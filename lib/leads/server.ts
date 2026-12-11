/**
 * Server helpers for /api/lead: rate limiting, idempotency, Turnstile,
 * backup storage and sales notifications. Upstash Redis is used through its
 * REST API (no SDK) when UPSTASH_REDIS_REST_URL / _TOKEN are set; otherwise
 * in-memory fallbacks are used. On Netlify Functions memory is per function
 * instance (instances are recycled and run in parallel), so the in-memory rate
 * limit and duplicate check are best-effort only and the backup goes to the
 * function log. Upstash's free tier is recommended for production (DEPLOYMENT.md).
 */

// ---------------------------------------------------------------------------
// Request helpers

/**
 * Visitor IP. On Netlify, `x-nf-client-connection-ip` is the address that
 * connected to Netlify's edge (not spoofable by the client); the leftmost
 * `x-forwarded-for` entry is only a fallback for other hosts and local dev.
 */
export function getClientIp(headers: Headers): string | undefined {
  const netlify = headers.get('x-nf-client-connection-ip')?.trim()
  const xff = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const ip = netlify || xff || headers.get('x-real-ip')?.trim() || undefined
  return ip && ip.length <= 64 && /^[0-9a-f:.]+$/i.test(ip) ? ip : undefined
}

/** Netlify's `x-nf-geo` header: base64-encoded JSON, e.g. {"country":{"code":"AE"}}. */
function netlifyGeoCountry(headers: Headers): string | undefined {
  const raw = headers.get('x-nf-geo')
  if (!raw || raw.length > 2048) return undefined
  try {
    const parsed = JSON.parse(Buffer.from(raw, 'base64').toString('utf8')) as {
      country?: { code?: unknown }
    }
    const code = parsed.country?.code
    return typeof code === 'string' ? code.toUpperCase() : undefined
  } catch {
    return undefined
  }
}

/**
 * Country hint from the CDN/edge, if the host provides one. Only used to route
 * a lead to a sales desk when the form has no country field.
 */
export function getGeoCountry(headers: Headers): string | undefined {
  const v =
    netlifyGeoCountry(headers) ||
    headers.get('x-vercel-ip-country') ||
    headers.get('cf-ipcountry') ||
    undefined
  return v && /^[A-Z]{2}$/.test(v) ? v : undefined
}

// ---------------------------------------------------------------------------
// Upstash REST

function upstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim()
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  return url && token ? { url: url.replace(/\/+$/, ''), token } : null
}

type RedisCommand = Array<string | number>

async function upstashPipeline(commands: RedisCommand[]): Promise<Array<{ result?: unknown; error?: string }>> {
  const cfg = upstashConfig()
  if (!cfg) throw new Error('Upstash not configured')
  const res = await fetch(`${cfg.url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(3_000),
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`Upstash ${res.status}`)
  return (await res.json()) as Array<{ result?: unknown; error?: string }>
}

// ---------------------------------------------------------------------------
// Rate limit: 5 submissions / 10 minutes / IP

const RATE_LIMIT = 5
const RATE_WINDOW_SECONDS = 600
const memoryHits = new Map<string, { count: number; resetAt: number }>()

export async function checkRateLimit(ip: string | undefined): Promise<{ allowed: boolean }> {
  if (!ip) return { allowed: true }
  const key = `lead:rl:${ip}`
  if (upstashConfig()) {
    try {
      const [incr] = await upstashPipeline([
        ['INCR', key],
        ['EXPIRE', key, RATE_WINDOW_SECONDS, 'NX'],
      ])
      return { allowed: Number(incr?.result ?? 0) <= RATE_LIMIT }
    } catch (err) {
      console.error('[lead] rate limit store failed, falling back to memory', err)
    }
  }
  const now = Date.now()
  if (memoryHits.size > 5000) {
    for (const [k, v] of memoryHits) if (v.resetAt < now) memoryHits.delete(k)
  }
  const entry = memoryHits.get(key)
  if (!entry || entry.resetAt < now) {
    memoryHits.set(key, { count: 1, resetAt: now + RATE_WINDOW_SECONDS * 1000 })
    return { allowed: true }
  }
  entry.count += 1
  return { allowed: entry.count <= RATE_LIMIT }
}

// ---------------------------------------------------------------------------
// Idempotency: same email + form + asset within 10 minutes → same lead

const IDEMPOTENCY_SECONDS = 600
const memoryIdem = new Map<string, { leadId: string; expiresAt: number }>()

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Claim an idempotency key. Returns the existing leadId when this is a
 * duplicate submission, otherwise null (and records `leadId`).
 */
export async function claimIdempotency(parts: string[], leadId: string): Promise<string | null> {
  const key = `lead:idem:${await sha256Hex(parts.join('|').toLowerCase())}`
  if (upstashConfig()) {
    try {
      const [set, get] = await upstashPipeline([
        ['SET', key, leadId, 'NX', 'EX', IDEMPOTENCY_SECONDS],
        ['GET', key],
      ])
      if (set?.result === 'OK') return null
      return typeof get?.result === 'string' ? get.result : null
    } catch (err) {
      console.error('[lead] idempotency store failed, falling back to memory', err)
    }
  }
  const now = Date.now()
  const existing = memoryIdem.get(key)
  if (existing && existing.expiresAt > now) return existing.leadId
  if (memoryIdem.size > 5000) {
    for (const [k, v] of memoryIdem) if (v.expiresAt < now) memoryIdem.delete(k)
  }
  memoryIdem.set(key, { leadId, expiresAt: now + IDEMPOTENCY_SECONDS * 1000 })
  return null
}

// ---------------------------------------------------------------------------
// Cloudflare Turnstile

export function turnstileEnabled(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim())
}

export async function verifyTurnstile(token: string, ip?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim()
  if (!secret) return true
  try {
    const body = new URLSearchParams({ secret, response: token })
    if (ip) body.set('remoteip', ip)
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(5_000),
      cache: 'no-store',
    })
    const json = (await res.json()) as { success?: boolean; 'error-codes'?: string[] }
    if (!json.success) console.warn('[lead] turnstile rejected', json['error-codes'])
    return Boolean(json.success)
  } catch (err) {
    // Fail open: a Cloudflare outage must not cost us leads. Honeypot, timing
    // and rate limiting still apply.
    console.error('[lead] turnstile verify failed (allowing)', err)
    return true
  }
}

// ---------------------------------------------------------------------------
// Email checks

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com', 'guerrillamail.com', 'guerrillamail.net', 'sharklasers.com', '10minutemail.com',
  'tempmail.com', 'temp-mail.org', 'tempmailo.com', 'yopmail.com', 'trashmail.com', 'getnada.com',
  'dispostable.com', 'maildrop.cc', 'throwawaymail.com', 'fakeinbox.com', 'mintemail.com',
  'mohmal.com', 'emailondeck.com', 'moakt.com', 'burnermail.io', 'spamgourmet.com', 'mailnesia.com',
  'tempinbox.com', 'mytemp.email', 'tempr.email', 'discard.email', 'mailcatch.com',
])

const FREE_MAIL_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.in', 'yahoo.in', 'ymail.com', 'rocketmail.com',
  'hotmail.com', 'outlook.com', 'live.com', 'msn.com', 'icloud.com', 'me.com', 'mac.com', 'aol.com',
  'proton.me', 'protonmail.com', 'zoho.com', 'zohomail.com', 'zohomail.in', 'gmx.com', 'gmx.net',
  'yandex.com', 'yandex.ru', 'mail.com', 'rediffmail.com', 'hey.com', 'tutanota.com',
])

export function emailDomain(email: string): string {
  return email.split('@')[1]?.trim().toLowerCase() ?? ''
}

export function isDisposableEmail(email: string): boolean {
  const d = emailDomain(email)
  return DISPOSABLE_DOMAINS.has(d)
}

export function isFreeEmail(email: string): boolean {
  const d = emailDomain(email)
  return FREE_MAIL_DOMAINS.has(d) || /^(hotmail|outlook|live|yahoo)\.[a-z.]+$/.test(d)
}

// ---------------------------------------------------------------------------
// Backup (before HubSpot)

const BACKUP_LIST = 'leads:backup'
const BACKUP_MAX = 10_000

export async function backupLead(record: Record<string, unknown>): Promise<'upstash' | 'log'> {
  const line = JSON.stringify(record)
  if (upstashConfig()) {
    try {
      await upstashPipeline([
        ['LPUSH', BACKUP_LIST, line],
        ['LTRIM', BACKUP_LIST, 0, BACKUP_MAX - 1],
      ])
      return 'upstash'
    } catch (err) {
      console.error('[lead] backup store failed, logging instead', err)
    }
  }
  console.log(`[lead-backup] ${line}`)
  return 'log'
}

/** Record the HubSpot outcome next to the backup, for reconciliation. */
export async function recordLeadOutcome(leadId: string, outcome: Record<string, unknown>): Promise<void> {
  const line = JSON.stringify({ leadId, ...outcome, at: new Date().toISOString() })
  if (upstashConfig()) {
    try {
      await upstashPipeline([
        ['LPUSH', 'leads:outcomes', line],
        ['LTRIM', 'leads:outcomes', 0, BACKUP_MAX - 1],
      ])
      return
    } catch {
      /* fall through */
    }
  }
  console.log(`[lead-outcome] ${line}`)
}

// ---------------------------------------------------------------------------
// Notifications (Teams Workflows webhook and/or Slack incoming webhook)

export type SalesDesk = 'gcc' | 'india' | 'other'

export interface LeadNotification {
  leadId: string
  desk: SalesDesk
  formType: string
  name: string
  email: string
  company?: string
  country?: string
  product?: string
  timeline?: string
  campaignId?: string
  asset?: string
  page?: string
  firstTouchSource?: string
  freeEmail: boolean
  hubspotOk: boolean
}

function deskWebhook(base: 'LEADS_TEAMS_WEBHOOK_URL' | 'LEADS_SLACK_WEBHOOK_URL', desk: SalesDesk) {
  const suffix = desk === 'india' ? '_INDIA' : desk === 'gcc' ? '_GCC' : ''
  return (suffix && process.env[`${base}${suffix}`]?.trim()) || process.env[base]?.trim() || undefined
}

/** Neutralise markdown in visitor-supplied text (Teams/Slack link and formatting syntax). */
function plain(value: string): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/([\[\]()*_~`|\\])/g, '\\$1')
    .slice(0, 300)
}

/** Slack control sequences (<!channel>, <url|label>) are only possible via & < >. */
function slackEscape(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function facts(n: LeadNotification): Array<[string, string]> {
  const rows: Array<[string, string | undefined]> = [
    ['Name', n.name],
    ['Email', n.email + (n.freeEmail ? ' (free mail)' : '')],
    ['Company', n.company],
    ['Country', n.country],
    ['Product', n.product],
    ['Timeline', n.timeline],
    ['Form', n.formType],
    ['Asset', n.asset],
    ['Campaign', n.campaignId],
    ['Page', n.page],
    ['First touch', n.firstTouchSource],
    ['Lead ID', n.leadId],
    ['HubSpot', n.hubspotOk ? 'synced' : 'NOT synced — add manually from the backup'],
  ]
  return rows
    .filter((r): r is [string, string] => Boolean(r[1]))
    .map(([t, v]) => [t, t === 'HubSpot' || t === 'Lead ID' ? v : plain(v)])
}

function deskLabel(desk: SalesDesk) {
  return desk === 'india' ? 'India desk' : desk === 'gcc' ? 'GCC desk' : 'Unrouted'
}

export async function notifyLead(n: LeadNotification): Promise<void> {
  const title = `New ${n.formType.replace('_', ' ')} lead (${deskLabel(n.desk)}): ${plain(n.name)}${n.company ? `, ${plain(n.company)}` : ''}`
  const rows = facts(n)
  const jobs: Promise<unknown>[] = []

  const teams = deskWebhook('LEADS_TEAMS_WEBHOOK_URL', n.desk)
  if (teams) {
    jobs.push(
      fetch(teams, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5_000),
        body: JSON.stringify({
          type: 'message',
          attachments: [
            {
              contentType: 'application/vnd.microsoft.card.adaptive',
              content: {
                $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
                type: 'AdaptiveCard',
                version: '1.4',
                body: [
                  { type: 'TextBlock', size: 'Medium', weight: 'Bolder', wrap: true, text: title },
                  { type: 'FactSet', facts: rows.map(([t, v]) => ({ title: t, value: v })) },
                ],
              },
            },
          ],
        }),
      }).then((r) => {
        if (!r.ok) console.error('[lead] teams webhook', r.status)
      }),
    )
  }

  const slack = deskWebhook('LEADS_SLACK_WEBHOOK_URL', n.desk)
  if (slack) {
    jobs.push(
      fetch(slack, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5_000),
        body: JSON.stringify({
          text: `${slackEscape(title)}\n${rows.map(([t, v]) => `• *${t}:* ${slackEscape(v)}`).join('\n')}`,
        }),
      }).then((r) => {
        if (!r.ok) console.error('[lead] slack webhook', r.status)
      }),
    )
  }

  const results = await Promise.allSettled(jobs)
  for (const r of results) if (r.status === 'rejected') console.error('[lead] notification failed', r.reason)
}
