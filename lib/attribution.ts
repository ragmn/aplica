/**
 * First-party attribution capture (client) and payload helpers.
 *
 * Cookies (all SameSite=Lax, Secure on https, path=/):
 *  - apl_ft  first touch, written once, never overwritten (400 days)
 *  - apl_lt  last touch, refreshed when the URL carries utm_* / click IDs or a
 *            new session starts from an external referrer (90 days)
 *  - apl_sess session page count + entry page (session cookie)
 * Values are JSON encoded as base64url.
 *
 * LEGAL REVIEW: these are first-party, non-advertising cookies used to attribute
 * enquiries. Confirm with counsel whether they can be treated as strictly
 * necessary in SA/OM/QA (opt-in regimes) or must wait for consent.
 */

export const FT_COOKIE = 'apl_ft'
export const LT_COOKIE = 'apl_lt'
export const SESSION_COOKIE = 'apl_sess'

const FT_MAX_AGE = 400 * 24 * 60 * 60
const LT_MAX_AGE = 90 * 24 * 60 * 60

export const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
] as const

export const CLICK_ID_KEYS = [
  'gclid',
  'gbraid',
  'wbraid',
  'msclkid',
  'li_fat_id',
  'fbclid',
  'ttclid',
] as const

export type UtmKey = (typeof UTM_KEYS)[number]
export type ClickIdKey = (typeof CLICK_ID_KEYS)[number]

export type Touch = Partial<Record<UtmKey | ClickIdKey, string>> & {
  /** path + query, max 500 chars */
  landing_page?: string
  /** referrer host + path (no query) */
  referrer?: string
  /** ISO timestamp */
  ts: string
}

export interface SessionInfo {
  /** pages viewed this session */
  n: number
  /** entry page (path + query, max 300) */
  e: string
}

export interface AttributionPayload {
  ft: Touch | null
  lt: Touch | null
  session: SessionInfo | null
  hutk?: string
  gaClientId?: string
  /** gclid recovered from Google's _gcl_aw conversion-linker cookie */
  gclAw?: string
  /** gbraid recovered from _gcl_gb */
  gclGb?: string
}

/** Referrer hosts that should never count as a new marketing touch. */
const IGNORED_REFERRER_HOSTS = [
  'calendly.com',
  'hubspot.com',
  'hs-sites.com',
  'hsforms.com',
  'challenges.cloudflare.com',
  'accounts.google.com',
  'login.microsoftonline.com',
]

// ---------------------------------------------------------------------------
// encoding (works in browser and Node 18+)

function utf8ToBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlToUtf8(input: string): string {
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/')
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new TextDecoder().decode(bytes)
}

export function encodeCookieValue(value: unknown): string {
  return utf8ToBase64Url(JSON.stringify(value))
}

export function decodeCookieValue<T>(raw: string | undefined | null): T | null {
  if (!raw) return null
  try {
    return JSON.parse(base64UrlToUtf8(raw)) as T
  } catch {
    return null
  }
}

// ---------------------------------------------------------------------------
// cookie helpers (browser only, never throw)

function readCookie(name: string): string | undefined {
  try {
    if (typeof document === 'undefined') return undefined
    const parts = document.cookie ? document.cookie.split('; ') : []
    for (const part of parts) {
      const idx = part.indexOf('=')
      if (idx === -1) continue
      if (part.slice(0, idx) === name) return decodeURIComponent(part.slice(idx + 1))
    }
  } catch {
    /* blocked */
  }
  return undefined
}

function writeCookie(name: string, value: string, maxAgeSeconds?: number): void {
  try {
    if (typeof document === 'undefined') return
    const secure = window.location.protocol === 'https:' ? '; Secure' : ''
    const maxAge = maxAgeSeconds ? `; Max-Age=${maxAgeSeconds}` : ''
    document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; SameSite=Lax${maxAge}${secure}`
  } catch {
    /* blocked */
  }
}

// ---------------------------------------------------------------------------
// capture

function clip(value: string | null | undefined, max: number): string | undefined {
  if (!value) return undefined
  const v = value.trim()
  return v ? v.slice(0, max) : undefined
}

function hostMatches(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`)
}

function externalReferrer(): string | undefined {
  try {
    if (!document.referrer) return undefined
    const ref = new URL(document.referrer)
    const host = ref.hostname.toLowerCase()
    const own = window.location.hostname.toLowerCase().replace(/^www\./, '')
    if (hostMatches(host.replace(/^www\./, ''), own)) return undefined
    if (IGNORED_REFERRER_HOSTS.some((d) => hostMatches(host, d))) return undefined
    return clip(`${ref.hostname}${ref.pathname}`, 300)
  } catch {
    return undefined
  }
}

function buildTouch(search: URLSearchParams, referrer: string | undefined): {
  touch: Touch
  hasCampaign: boolean
} {
  const touch: Touch = { ts: new Date().toISOString() }
  let hasCampaign = false
  for (const key of UTM_KEYS) {
    const v = clip(search.get(key), 150)
    if (v) {
      touch[key] = v
      hasCampaign = true
    }
  }
  for (const key of CLICK_ID_KEYS) {
    const v = clip(search.get(key), 300)
    if (v) {
      touch[key] = v
      hasCampaign = true
    }
  }
  touch.landing_page = clip(window.location.pathname + window.location.search, 500)
  if (referrer) touch.referrer = referrer
  return { touch, hasCampaign }
}

let lastCapturedUrl: string | null = null

/**
 * Record the current page view for attribution. Safe to call on every route
 * change; repeated calls for the same URL are ignored.
 */
export function captureAttribution(): void {
  try {
    if (typeof window === 'undefined') return
    const url = window.location.pathname + window.location.search
    if (url === lastCapturedUrl) return
    lastCapturedUrl = url

    const session = decodeCookieValue<SessionInfo>(readCookie(SESSION_COOKIE))
    const isNewSession = !session
    const nextSession: SessionInfo = session
      ? { n: Math.min((session.n || 0) + 1, 9999), e: session.e }
      : { n: 1, e: url.slice(0, 300) }
    writeCookie(SESSION_COOKIE, encodeCookieValue(nextSession))

    // document.referrer does not change on client-side navigations, so only
    // trust it on the first page of a session.
    const referrer = isNewSession ? externalReferrer() : undefined
    const search = new URLSearchParams(window.location.search)
    const { touch, hasCampaign } = buildTouch(search, referrer)

    const ft = decodeCookieValue<Touch>(readCookie(FT_COOKIE))
    if (!ft) writeCookie(FT_COOKIE, encodeCookieValue(touch), FT_MAX_AGE)

    const lt = decodeCookieValue<Touch>(readCookie(LT_COOKIE))
    if (!lt || hasCampaign || referrer) {
      writeCookie(LT_COOKIE, encodeCookieValue(touch), LT_MAX_AGE)
    }
  } catch {
    /* never break the page */
  }
}

/** GA client id from the _ga cookie (GA1.1.123.456 → 123.456). */
function gaClientId(): string | undefined {
  const raw = readCookie('_ga')
  if (!raw) return undefined
  const parts = raw.split('.')
  if (parts.length < 4) return undefined
  return parts.slice(-2).join('.')
}

/** Google conversion-linker cookie: GCL.<ts>.<click id> */
function gclCookie(name: string): string | undefined {
  const raw = readCookie(name)
  if (!raw) return undefined
  const parts = raw.split('.')
  return parts.length >= 3 ? clip(parts.slice(2).join('.'), 300) : undefined
}

/** Everything the lead API needs for attribution. Browser only. */
export function getAttributionPayload(): AttributionPayload {
  return {
    ft: decodeCookieValue<Touch>(readCookie(FT_COOKIE)),
    lt: decodeCookieValue<Touch>(readCookie(LT_COOKIE)),
    session: decodeCookieValue<SessionInfo>(readCookie(SESSION_COOKIE)),
    hutk: clip(readCookie('hubspotutk'), 100),
    gaClientId: gaClientId(),
    gclAw: gclCookie('_gcl_aw'),
    gclGb: gclCookie('_gcl_gb'),
  }
}
