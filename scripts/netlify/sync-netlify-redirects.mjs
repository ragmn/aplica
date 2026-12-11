#!/usr/bin/env node
/**
 * Regenerates the legacy-URL block in netlify.toml from lib/redirects.json.
 *
 *   node scripts/netlify/sync-netlify-redirects.mjs          # rewrite netlify.toml
 *   node scripts/netlify/sync-netlify-redirects.mjs --check  # exit 1 if out of date
 *
 * Generated rules:
 *   - `gone`: 410 Gone, body served from public/gone.html (force = true so the
 *     rule wins over any page or static file).
 *   - `stripQuery`: 301 from `/<path>?action=login|register` to `/<path>`.
 *     Netlify matches a rule with `query` only when the listed parameters are
 *     the ONLY ones on the URL; anything else falls through to the page, whose
 *     canonical tag points at the clean URL.
 *
 * netlify.toml must be committed: Netlify reads it before the build starts, so
 * it cannot be generated during the build. No dependencies; Node 20.10+.
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const tomlPath = path.join(root, 'netlify.toml')
const dataPath = path.join(root, 'lib', 'redirects.json')

const BEGIN = '# BEGIN GENERATED LEGACY RULES'
const END = '# END GENERATED LEGACY RULES'
const GONE_PAGE = '/gone.html'

const data = JSON.parse(await readFile(dataPath, 'utf8'))
const check = process.argv.includes('--check')

/** TOML basic string. Paths here are plain ASCII, so escaping quotes and backslashes is enough. */
const q = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`

function assertPath(p) {
  if (typeof p !== 'string' || !p.startsWith('/') || /\s/.test(p)) {
    throw new Error(`Invalid path in lib/redirects.json: ${JSON.stringify(p)}`)
  }
  if (p.includes('*') && !p.endsWith('/*')) {
    throw new Error(`Netlify only allows * at the end of a path: ${p}`)
  }
  return p
}

function goneRule(from) {
  return [
    '[[redirects]]',
    `  from = ${q(assertPath(from))}`,
    `  to = ${q(GONE_PAGE)}`,
    '  status = 410',
    '  force = true',
  ].join('\n')
}

const froms = []
const seen = new Set()
const add = (p) => {
  const key = p.toLowerCase()
  if (!seen.has(key)) {
    seen.add(key)
    froms.push(p)
  }
}
for (const prefix of data.gone.prefixes) {
  const p = prefix.replace(/\/+$/, '')
  add(p)
  add(`${p}/*`)
}
for (const p of data.gone.exact) add(p)
for (const p of data.gone.placeholders ?? []) add(p)

const blocks = []
blocks.push(`# 410 Gone (${froms.length} rules)`)
for (const from of froms) blocks.push(goneRule(from))

const { key, values } = data.stripQuery
if (!/^[a-z][a-z0-9_]*$/i.test(key)) throw new Error(`Invalid stripQuery.key: ${key}`)
blocks.push(`# ?${key}=${values.join('|')} -> same path without the parameter`)
for (const value of values) {
  if (!/^[a-z0-9_-]+$/i.test(value)) throw new Error(`Invalid stripQuery value: ${value}`)
  blocks.push(
    [
      '[[redirects]]',
      '  from = "/*"',
      '  to = "/:splat"',
      '  status = 301',
      '  force = true',
      `  query = {${key} = ${q(value)}}`,
    ].join('\n'),
  )
}

const generated = `${BEGIN}\n# Source: lib/redirects.json. Regenerate with: node scripts/netlify/sync-netlify-redirects.mjs\n\n${blocks.join('\n\n')}\n\n${END}`

const toml = await readFile(tomlPath, 'utf8')
const start = toml.indexOf(BEGIN)
const end = toml.indexOf(END)
if (start === -1 || end === -1 || end < start) {
  console.error(`netlify.toml is missing the "${BEGIN}" / "${END}" markers.`)
  process.exit(1)
}
const next = toml.slice(0, start) + generated + toml.slice(end + END.length)

if (check) {
  if (next !== toml) {
    console.error('netlify.toml is out of date with lib/redirects.json. Run: node scripts/netlify/sync-netlify-redirects.mjs')
    process.exit(1)
  }
  console.log(`netlify.toml is up to date (${froms.length} gone rules, ${values.length} query rules).`)
} else {
  if (next !== toml) await writeFile(tomlPath, next)
  console.log(`${next !== toml ? 'Updated' : 'Unchanged'} netlify.toml: ${froms.length} gone rules, ${values.length} query rules.`)
}
