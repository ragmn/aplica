/**
 * Shared helpers for the Contentful scripts (Node 22+, ESM, no dependencies).
 *
 * - Reads .env.local / .env from the repo root (simple KEY=VALUE parser, no dotenv).
 * - Talks to the Content Management API (CMA) with CONTENTFUL_MANAGEMENT_TOKEN.
 * - Throttles to ~5 requests/second and retries 429 / 5xx responses.
 * - Never prints tokens.
 */
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

/* ─── Environment ─────────────────────────────────────────────────────────── */

function parseEnvFile(file) {
  const out = {}
  if (!existsSync(file)) return out
  for (const raw of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/)
    if (!m) continue
    let value = m[2].trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    } else {
      value = value.replace(/\s+#.*$/, '')
    }
    out[m[1]] = value
  }
  return out
}

/** Loads .env.local then .env into process.env (existing env vars win). */
export function loadEnv() {
  for (const name of ['.env.local', '.env']) {
    const vars = parseEnvFile(join(ROOT, name))
    for (const [k, v] of Object.entries(vars)) {
      if (process.env[k] === undefined || process.env[k] === '') process.env[k] = v
    }
  }
  return process.env
}

export function requireEnv(...names) {
  const missing = names.filter((n) => !process.env[n])
  if (missing.length) {
    console.error(`Missing environment variable(s): ${missing.join(', ')} (set them in .env.local)`)
    process.exit(1)
  }
}

/* ─── CMA client ──────────────────────────────────────────────────────────── */

const CMA_HOST = 'https://api.contentful.com'
const MIN_SPACING_MS = 200
let lastRequestAt = 0
export const stats = { requests: 0, retries: 0 }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function throttle() {
  const wait = lastRequestAt + MIN_SPACING_MS - Date.now()
  if (wait > 0) await sleep(wait)
  lastRequestAt = Date.now()
}

export class CmaError extends Error {
  constructor(message, status, details) {
    super(message)
    this.name = 'CmaError'
    this.status = status
    this.details = details
  }
}

export function spaceBase() {
  const space = process.env.CONTENTFUL_SPACE_ID
  const env = process.env.CONTENTFUL_ENVIRONMENT || 'master'
  return `/spaces/${encodeURIComponent(space)}/environments/${encodeURIComponent(env)}`
}

/**
 * CMA request. `path` is relative to the API host (use spaceBase()).
 * Returns parsed JSON, or null for 404 when `allow404` is set.
 */
export async function cma(method, path, { body, version, contentTypeId, allow404 = false } = {}) {
  const headers = {
    Authorization: `Bearer ${process.env.CONTENTFUL_MANAGEMENT_TOKEN}`,
    'Content-Type': 'application/vnd.contentful.management.v1+json',
  }
  if (version !== undefined) headers['X-Contentful-Version'] = String(version)
  if (contentTypeId) headers['X-Contentful-Content-Type'] = contentTypeId

  for (let attempt = 0; attempt < 8; attempt++) {
    await throttle()
    stats.requests++
    let res
    try {
      res = await fetch(`${CMA_HOST}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    } catch (err) {
      if (attempt < 4) {
        stats.retries++
        await sleep(1000 * (attempt + 1))
        continue
      }
      throw new CmaError(`${method} ${path}: network error ${err.message}`)
    }

    if (res.status === 429) {
      const reset = Number(res.headers.get('X-Contentful-RateLimit-Reset') || '1')
      stats.retries++
      await sleep(Math.max(1, reset) * 1000 + 100)
      continue
    }
    if (res.status >= 500 && attempt < 4) {
      stats.retries++
      await sleep(1000 * (attempt + 1))
      continue
    }
    if (res.status === 404 && allow404) return null
    if (res.status === 204) return {}

    const text = await res.text()
    let json
    try {
      json = text ? JSON.parse(text) : {}
    } catch {
      json = { raw: text.slice(0, 500) }
    }
    if (!res.ok) {
      const details = json?.details ? JSON.stringify(json.details).slice(0, 1500) : ''
      throw new CmaError(`${method} ${path} -> HTTP ${res.status} ${json?.sys?.id ?? ''} ${json?.message ?? ''} ${details}`.trim(), res.status, json)
    }
    return json
  }
  throw new CmaError(`${method} ${path}: gave up after repeated rate limiting / server errors`)
}

/* ─── Locale + entries ────────────────────────────────────────────────────── */

let defaultLocale
export async function getDefaultLocale() {
  if (defaultLocale) return defaultLocale
  const res = await cma('GET', `${spaceBase()}/locales`)
  defaultLocale = res.items.find((l) => l.default)?.code ?? 'en-US'
  return defaultLocale
}

/** Wraps plain field values as { field: { [locale]: value } }, dropping undefined/null. */
export function localize(fields, locale) {
  const out = {}
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null) continue
    out[k] = { [locale]: v }
  }
  return out
}

export const link = (id) => ({ sys: { type: 'Link', linkType: 'Entry', id } })

/**
 * Creates or updates an entry with a fixed id, then publishes it.
 * Returns 'created' | 'updated' | 'unchanged'.
 */
export async function upsertEntry(id, contentTypeId, plainFields, { publish = true } = {}) {
  const locale = await getDefaultLocale()
  const fields = localize(plainFields, locale)
  const path = `${spaceBase()}/entries/${encodeURIComponent(id)}`
  const existing = await cma('GET', path, { allow404: true })

  let entry
  let action
  if (!existing) {
    entry = await cma('PUT', path, { body: { fields }, contentTypeId })
    action = 'created'
  } else {
    if (existing.sys.contentType.sys.id !== contentTypeId) {
      throw new CmaError(`Entry ${id} exists with content type ${existing.sys.contentType.sys.id}, expected ${contentTypeId}`)
    }
    const same = JSON.stringify(sortKeys(existing.fields)) === JSON.stringify(sortKeys(fields))
    const isPublishedCurrent = existing.sys.publishedVersion && existing.sys.version === existing.sys.publishedVersion + 1
    if (same && (!publish || isPublishedCurrent)) return { action: 'unchanged', entry: existing }
    entry = same ? existing : await cma('PUT', path, { body: { fields }, version: existing.sys.version })
    action = same ? 'republished' : 'updated'
  }

  if (publish) {
    entry = await cma('PUT', `${path}/published`, { version: entry.sys.version })
  }
  return { action, entry }
}

/** Deep copy with object keys sorted (for order-insensitive comparisons). */
export function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys)
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]))
  }
  return v
}
