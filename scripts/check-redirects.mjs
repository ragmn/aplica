#!/usr/bin/env node
/**
 * Verifies the legacy WordPress URL map against a running deployment.
 *
 *   node scripts/check-redirects.mjs                                  # http://localhost:3000 (next start)
 *   node scripts/check-redirects.mjs https://deploy-preview-12--<site>.netlify.app --netlify
 *   node scripts/check-redirects.mjs https://aplicatech.com --netlify --robots=allow
 *   ... --verbose                                                     # print passing checks too
 *
 * Reads lib/redirects.json (the same data next.config.ts and netlify.toml use)
 * and, for each legacy URL with and without a trailing slash, follows redirects
 * manually (max 4 hops) and asserts:
 *   - redirect rules (next.config.ts): final redirect status 301/308 (permanent)
 *     or 302/307 (temporary), Location equal to the expected destination, and
 *     the destination itself answers 200;
 *   - with --netlify only (these rules live in netlify.toml, so `next start`
 *     does not have them):
 *       gone rules: status 410 (a 404 is reported as a FAIL with a hint);
 *       ?action=login|register: 301/308 to the same path without the parameter;
 *   - --robots=allow|disallow: robots.txt allows crawling (production) or
 *     blocks it (deploy previews / branch deploys).
 * Also checks that the main routes, robots.txt and sitemap.xml answer 200.
 * Exits 1 on any failure. No dependencies (Node 20.10+ for JSON import attributes).
 */
import data from '../lib/redirects.json' with { type: 'json' }

const args = process.argv.slice(2)
const verbose = args.includes('--verbose')
const netlify = args.includes('--netlify')
const robotsArg = args.find((a) => a.startsWith('--robots='))?.split('=')[1]
if (robotsArg && !['allow', 'disallow'].includes(robotsArg)) {
  console.error('--robots must be "allow" or "disallow"')
  process.exit(2)
}
const base = (args.find((a) => !a.startsWith('--')) ?? 'http://localhost:3000').replace(/\/+$/, '')
const MAX_HOPS = 4
const CONCURRENCY = 8

const PERMANENT = [301, 308]
const TEMPORARY = [302, 307]

/** @typedef {{ name: string, path: string, kind: 'redirect'|'gone'|'strip'|'ok'|'robots', expect?: string, permanent?: boolean }} Case */

/** @type {Case[]} */
const cases = []
const withSlash = (p) => (p === '/' || p.endsWith('/') || /\.[a-z0-9]+$/i.test(p) ? null : `${p}/`)

for (const rule of data.redirects) {
  const paths = rule.samples ?? (rule.source.includes(':') ? [] : [rule.source])
  if (paths.length === 0) console.warn(`! no samples for wildcard rule ${rule.source}`)
  for (const p of paths) {
    for (const path of [p, withSlash(p)].filter(Boolean)) {
      cases.push({ name: rule.source, path, kind: 'redirect', expect: rule.destination, permanent: rule.permanent })
    }
  }
}
if (netlify) {
  for (const p of data.gone.samples) {
    for (const path of [p, withSlash(p)].filter(Boolean)) cases.push({ name: 'gone', path, kind: 'gone' })
  }
  for (const p of data.stripQuery.samples) cases.push({ name: 'strip-query', path: p, kind: 'strip' })
}
if (robotsArg) cases.push({ name: 'robots', path: '/robots.txt', kind: 'robots', expect: robotsArg })
for (const p of ['/', '/solutions', '/industries', '/case-studies', '/insights', '/about', '/contact', '/hire', '/privacy', '/terms', '/cookies', '/robots.txt', '/sitemap.xml']) {
  cases.push({ name: 'live', path: p, kind: 'ok' })
}

/** Location header -> path+search+hash relative to base (absolute URLs on other hosts are kept whole). */
function normalise(location, from) {
  const url = new URL(location, from)
  const baseUrl = new URL(base)
  if (url.origin !== baseUrl.origin) return url.href
  return `${url.pathname}${url.search}${url.hash}`
}

async function request(path) {
  const hops = []
  let url = `${base}${path}`
  for (let i = 0; i <= MAX_HOPS; i++) {
    const res = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'aplica-redirect-check/1.0' } })
    const location = res.headers.get('location')
    hops.push({ status: res.status, location: location ? normalise(location, url) : null })
    await res.body?.cancel().catch(() => {})
    if (res.status < 300 || res.status >= 400 || !location) break
    url = new URL(location, url).href.split('#')[0]
  }
  return hops
}

const isTrailingSlashHop = (hop, path) =>
  PERMANENT.includes(hop.status) && path.endsWith('/') && hop.location === path.replace(/\/+$/, '')

async function check(c) {
  const hops = await request(c.path)
  const chain = hops.map((h) => `${h.status}${h.location ? ` -> ${h.location}` : ''}`).join(' | ')
  const fail = (why) => ({ ok: false, c, chain, why })
  const pass = () => ({ ok: true, c, chain })

  // Ignore Next's own trailing-slash normalisation hop (/path/ -> /path).
  const rest = hops.length > 1 && isTrailingSlashHop(hops[0], c.path) ? hops.slice(1) : hops

  if (c.kind === 'ok') return rest[0].status === 200 ? pass() : fail(`expected 200, got ${rest[0].status}`)

  if (c.kind === 'robots') {
    if (rest[0].status !== 200) return fail(`expected 200, got ${rest[0].status}`)
    const text = await (await fetch(`${base}/robots.txt`)).text()
    const blocksAll = /^disallow:\s*\/\s*$/im.test(text)
    if (c.expect === 'disallow') return blocksAll ? pass() : fail('robots.txt should block all crawling on this deploy')
    if (blocksAll) return fail('robots.txt blocks all crawling (check CONTEXT / SITE_INDEXABLE)')
    return /sitemap:\s*\S+/i.test(text) ? pass() : fail('robots.txt has no Sitemap line')
  }

  if (c.kind === 'gone') {
    const last = rest[rest.length - 1]
    if (rest.length === 1 && last.status === 410) return pass()
    if (last.status === 404) return fail('expected 410 Gone, got 404 (netlify.toml 410 rules not applied? see DEPLOYMENT.md)')
    return fail('expected 410 Gone')
  }

  if (c.kind === 'strip') {
    const expected = c.path.split('?')[0]
    const first = rest[0]
    if (!PERMANENT.includes(first.status)) return fail(`expected 301/308, got ${first.status}`)
    return first.location === expected ? pass() : fail(`expected Location ${expected}`)
  }

  // redirect: the first non-trailing-slash hop must be the mapped redirect.
  const first = rest[0]
  const allowed = c.permanent ? PERMANENT : TEMPORARY
  if (!allowed.includes(first.status)) {
    return fail(`expected ${allowed.join('/')} got ${first.status}`)
  }
  if (first.location !== c.expect) return fail(`expected Location ${c.expect}`)
  const final = rest[rest.length - 1]
  if (rest.length > 2 || final.status !== 200) {
    return fail(`destination did not answer 200 in one hop (final ${final.status})`)
  }
  return pass()
}

async function run() {
  console.log(`Checking ${cases.length} URLs against ${base}${netlify ? ' (Netlify rules included)' : ''}\n`)
  if (!netlify) {
    console.log('Note: 410 Gone and ?action= rules live in netlify.toml; add --netlify when checking a Netlify deploy.\n')
  }
  const results = []
  let i = 0
  async function worker() {
    while (i < cases.length) {
      const c = cases[i++]
      try {
        results.push(await check(c))
      } catch (err) {
        results.push({ ok: false, c, chain: '', why: `request failed: ${err.message}` })
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))

  const failures = results.filter((r) => !r.ok)
  for (const r of results) {
    if (!r.ok || verbose) {
      console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.c.path}  [${r.chain}]${r.ok ? '' : `  ${r.why}`}`)
    }
  }
  console.log(`\n${results.length - failures.length}/${results.length} passed`)
  process.exit(failures.length ? 1 : 0)
}

run()
