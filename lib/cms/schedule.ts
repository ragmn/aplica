import type { CampaignPage } from './types'

const DAY_MS = 24 * 60 * 60 * 1000

/** Parses a Contentful Date (YYYY-MM-DD or ISO) as a UTC instant; undefined if invalid. */
function parse(d?: string): number | undefined {
  if (!d) return undefined
  const t = Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T00:00:00Z` : d)
  return Number.isNaN(t) ? undefined : t
}

/**
 * startDate is inclusive from 00:00 UTC; endDate is inclusive through the end of
 * that day (UTC). Missing dates mean "no limit".
 */
export function isWithinSchedule(
  p: { startDate?: string; endDate?: string },
  now: Date = new Date()
): boolean {
  const t = now.getTime()
  const start = parse(p.startDate)
  const end = parse(p.endDate)
  if (start !== undefined && t < start) return false
  if (end !== undefined && t >= startOfDay(end) + DAY_MS) return false
  return true
}

function startOfDay(t: number) {
  return t - (t % DAY_MS)
}

export type CampaignAvailability =
  | { available: true }
  | { available: false; reason: 'not-live' | 'not-started' | 'ended'; redirectTo?: string }

/**
 * Whether the public (non-draft) site should serve this page.
 * expired/paused/ended pages redirect when `redirectTo` is set, otherwise 404.
 */
export function campaignAvailability(page: CampaignPage, now: Date = new Date()): CampaignAvailability {
  const redirectTo = safeRedirect(page.redirectTo)
  if (page.status !== 'live') {
    return { available: false, reason: 'not-live', redirectTo: page.status === 'draft' ? undefined : redirectTo }
  }
  const start = parse(page.startDate)
  if (start !== undefined && now.getTime() < start) return { available: false, reason: 'not-started' }
  if (!isWithinSchedule(page, now)) return { available: false, reason: 'ended', redirectTo }
  return { available: true }
}

/** Allow site paths and https URLs only. */
export function safeRedirect(target?: string): string | undefined {
  if (!target) return undefined
  if (target.startsWith('/') && !target.startsWith('//')) return target
  try {
    const u = new URL(target)
    return u.protocol === 'https:' ? u.toString() : undefined
  } catch {
    return undefined
  }
}
