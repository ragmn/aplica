/**
 * Shared helpers for scripts/netlify/*.mjs (no dependencies, Node 20+).
 *
 * Values come from the process environment first, then from .env.local at the
 * repo root (parsed here, never printed). Secrets are never logged: use mask().
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

/** Minimal dotenv parser: KEY=value, optional quotes, # comments, no expansion. */
function parseDotenv(text) {
  const out = {}
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const m = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line)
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

let fileEnv
function loadFileEnv() {
  if (fileEnv) return fileEnv
  try {
    fileEnv = parseDotenv(readFileSync(path.join(repoRoot, '.env.local'), 'utf8'))
  } catch {
    fileEnv = {}
  }
  return fileEnv
}

/** process.env wins over .env.local. Empty strings count as unset. */
export function env(name) {
  const v = process.env[name]?.trim() || loadFileEnv()[name]?.trim()
  return v || undefined
}

export function requireEnv(name, hint = '') {
  const v = env(name)
  if (!v) {
    console.error(`Missing ${name}. Set it in .env.local or the environment.${hint ? ` ${hint}` : ''}`)
    process.exit(2)
  }
  return v
}

/** Shows only the start and end of a secret: "https://api.netlify.com/build_hooks/65ab…9f3c". */
export function mask(value) {
  if (!value) return '(none)'
  try {
    const u = new URL(value)
    const parts = u.pathname.split('/')
    const last = parts.pop() ?? ''
    const shown = last.length > 8 ? `${last.slice(0, 4)}…${last.slice(-4)}` : '…'
    return `${u.origin}${parts.join('/')}/${shown}${u.search ? '?…' : ''}`
  } catch {
    return value.length > 8 ? `${value.slice(0, 4)}…${value.slice(-4)}` : '…'
  }
}

/** Value of `--name=value` or `--name value`; undefined when absent. */
export function argValue(args, name) {
  const i = args.findIndex((a) => a === `--${name}` || a.startsWith(`--${name}=`))
  if (i === -1) return undefined
  const a = args[i]
  if (a.includes('=')) return a.slice(a.indexOf('=') + 1)
  const next = args[i + 1]
  return next && !next.startsWith('--') ? next : undefined
}

/** A Netlify build hook URL: https://api.netlify.com/build_hooks/<id>. */
export function isBuildHookUrl(value) {
  try {
    const u = new URL(value)
    return u.protocol === 'https:' && u.hostname === 'api.netlify.com' && /^\/build_hooks\/[A-Za-z0-9]+$/.test(u.pathname)
  } catch {
    return false
  }
}
