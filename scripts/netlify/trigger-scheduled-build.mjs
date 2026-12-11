#!/usr/bin/env node
/**
 * Daily check for campaign start/end dates. Because the site is generated at
 * build time, a campaign page whose startDate arrives (or whose endDate passes)
 * only appears/disappears on the next build. This script triggers a Netlify
 * build ONLY on days when a boundary was crossed, so it costs one Contentful
 * API call per day and a Netlify build only when needed.
 *
 *   node scripts/netlify/trigger-scheduled-build.mjs              # build if needed
 *   node scripts/netlify/trigger-scheduled-build.mjs --dry-run    # report only
 *   node scripts/netlify/trigger-scheduled-build.mjs --force      # always build
 *   ... --window-hours 24 --content-type campaignPage
 *
 * Run it once a day shortly after 00:00 UTC (dates are evaluated in UTC, like
 * lib/cms/schedule.ts), e.g. from the GitHub Actions workflow in DEPLOYMENT.md.
 *
 * Env (process env first, then .env.local):
 *   CONTENTFUL_SPACE_ID, CONTENTFUL_DELIVERY_TOKEN, CONTENTFUL_ENVIRONMENT (default master)
 *   NETLIFY_SCHEDULED_BUILD_HOOK_URL (falls back to NETLIFY_BUILD_HOOK_URL)
 *
 * Mirrors lib/cms/schedule.ts: startDate is live from 00:00 UTC that day;
 * endDate is live through the end of that day (UTC). No dependencies; Node 20+.
 */
import { argValue, env, isBuildHookUrl, mask, requireEnv } from './env.mjs'

const DAY_MS = 24 * 60 * 60 * 1000
const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const force = args.includes('--force')
const windowHours = Number(argValue(args, 'window-hours') ?? 24)
const contentType = argValue(args, 'content-type') ?? 'campaignPage'
if (!Number.isFinite(windowHours) || windowHours <= 0 || windowHours > 24 * 7) {
  console.error('--window-hours must be between 1 and 168')
  process.exit(2)
}

const hookUrl = env('NETLIFY_SCHEDULED_BUILD_HOOK_URL') || env('NETLIFY_BUILD_HOOK_URL')

/** Same parsing as lib/cms/schedule.ts: YYYY-MM-DD = 00:00 UTC, otherwise ISO. */
function parse(d) {
  if (typeof d !== 'string' || !d) return undefined
  const t = Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T00:00:00Z` : d)
  return Number.isNaN(t) ? undefined : t
}
const startOfDay = (t) => t - (t % DAY_MS)

async function fetchPages() {
  const space = requireEnv('CONTENTFUL_SPACE_ID')
  const token = requireEnv('CONTENTFUL_DELIVERY_TOKEN')
  const environment = env('CONTENTFUL_ENVIRONMENT') || 'master'
  const items = []
  let skip = 0
  for (;;) {
    const qs = new URLSearchParams({
      content_type: contentType,
      select: 'sys.id,fields.slug,fields.status,fields.startDate,fields.endDate',
      limit: '1000',
      skip: String(skip),
      locale: '*',
    })
    const res = await fetch(
      `https://cdn.contentful.com/spaces/${encodeURIComponent(space)}/environments/${encodeURIComponent(environment)}/entries?${qs}`,
      { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15_000) },
    )
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(`Contentful CDA ${res.status}: ${body?.message ?? res.statusText} (content type "${contentType}")`)
    }
    const page = await res.json()
    items.push(...(page.items ?? []))
    skip += page.items?.length ?? 0
    if (!page.items?.length || skip >= (page.total ?? 0)) break
  }
  // locale=* returns { field: { 'en-US': value } }; take the first locale's value.
  const first = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.values(v)[0] : v)
  return items.map((i) => ({
    id: i.sys?.id,
    slug: first(i.fields?.slug),
    status: first(i.fields?.status),
    startDate: first(i.fields?.startDate),
    endDate: first(i.fields?.endDate),
  }))
}

async function main() {
  const now = Date.now()
  const from = now - windowHours * 3600 * 1000
  const crossed = (t) => t !== undefined && t > from && t <= now

  const reasons = []
  if (force) reasons.push('--force')
  else {
    const pages = await fetchPages()
    for (const p of pages) {
      // Pages that are not "live" are never shown, so their dates do not matter.
      if (p.status && p.status !== 'live') continue
      const start = parse(p.startDate)
      const end = parse(p.endDate)
      if (crossed(start)) reasons.push(`${p.slug ?? p.id}: starts ${p.startDate}`)
      if (end !== undefined && crossed(startOfDay(end) + DAY_MS)) reasons.push(`${p.slug ?? p.id}: ended ${p.endDate}`)
    }
    console.log(`Checked ${pages.length} ${contentType} entries for start/end dates in the last ${windowHours} h.`)
  }

  if (!reasons.length) {
    console.log('No campaign started or ended in the window: no build needed.')
    return
  }
  console.log(`Build needed:\n${reasons.map((r) => `  - ${r}`).join('\n')}`)

  if (!hookUrl) {
    console.error('Set NETLIFY_SCHEDULED_BUILD_HOOK_URL (or NETLIFY_BUILD_HOOK_URL) to trigger the build.')
    process.exit(2)
  }
  if (!isBuildHookUrl(hookUrl)) {
    console.error(`Not a Netlify build hook URL: ${mask(hookUrl)}`)
    process.exit(2)
  }
  if (dryRun) {
    console.log(`Dry run: would POST to ${mask(hookUrl)}`)
    return
  }
  const title = encodeURIComponent(`Scheduled: ${reasons.length} campaign date change(s)`)
  const res = await fetch(`${hookUrl}?trigger_title=${title}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source: 'scheduled-campaign-check', reasons: reasons.slice(0, 20) }),
    signal: AbortSignal.timeout(15_000),
  })
  if (!res.ok) throw new Error(`Build hook returned ${res.status}`)
  console.log(`Build triggered (${mask(hookUrl)}).`)
}

main().catch((err) => {
  let message = String(err?.message ?? err)
  if (hookUrl) message = message.split(hookUrl).join(mask(hookUrl))
  console.error(message)
  process.exit(1)
})
