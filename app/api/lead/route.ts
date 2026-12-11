import { after, type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { leadMagnets } from '@/data/content'
import type { LeadFormType, LeadSubmitResult } from '@/lib/leads/types'
import { CONSENT_TEXT, findCountry } from '@/lib/leads/client'
import {
  backupLead,
  checkRateLimit,
  claimIdempotency,
  getClientIp,
  getGeoCountry,
  isDisposableEmail,
  isFreeEmail,
  notifyLead,
  recordLeadOutcome,
  turnstileEnabled,
  verifyTurnstile,
  type SalesDesk,
} from '@/lib/leads/server'
import { resolveFormGuid, submitHubSpotForm } from '@/lib/hubspot'
import { CLICK_ID_KEYS, UTM_KEYS, type Touch } from '@/lib/attribution'
import { signDownloadToken } from '@/lib/downloads'

/**
 * Unified lead endpoint for every form (contact, lead magnet, newsletter,
 * Contentful campaign forms). Contract: lib/leads/types.ts.
 *
 * Order: validate → anti-spam → backup → HubSpot (retry without unknown
 * fields) → respond; notifications run in after(). A missing or failing
 * HubSpot config never surfaces as an error to the visitor.
 *
 * Hosting: runs as a Netlify Function (Node.js) via the Next.js adapter. The
 * adapter supports after() through the platform's waitUntil, so the Teams/Slack
 * notifications finish after the response is sent (each webhook call has its
 * own 5 s timeout in notifyLead). Rate limit and duplicate checks are shared
 * across function instances only when Upstash is configured.
 */

const MAX_BODY_BYTES = 32 * 1024
const FIELD_NAME = /^[a-z][a-z0-9_]{1,60}$/
const LONG_FIELDS = new Set(['message'])
const NAME_FIELDS = ['firstname', 'lastname', 'company', 'jobtitle'] as const
const LINKISH = /(https?:\/\/|www\.|<|>|\[url)/i

const touchSchema = z.record(z.string(), z.unknown()).nullable().optional()

const bodySchema = z.object({
  formType: z.enum(['contact', 'lead_magnet', 'campaign', 'newsletter']),
  formGuid: z
    .string()
    .regex(/^[0-9a-f-]{36}$/i)
    .optional(),
  fields: z.record(z.string(), z.string().max(5000)),
  assetId: z.string().max(80).optional(),
  campaignId: z
    .string()
    .regex(/^[a-z0-9][a-z0-9_-]{0,79}$/i)
    .optional(),
  variantId: z
    .string()
    .regex(/^[a-z0-9][a-z0-9_-]{0,39}$/i)
    .optional(),
  consent: z.object({
    process: z.literal(true, { error: 'Consent to process your details is required' }),
    marketing: z.boolean(),
  }),
  turnstileToken: z.string().max(4096).optional(),
  hp: z.string().max(500).optional(),
  renderedAt: z.number(),
  meta: z
    .object({
      pageUri: z.string().max(2000).optional(),
      pageTitle: z.string().max(300).optional(),
      attribution: z
        .object({
          ft: touchSchema,
          lt: touchSchema,
          session: z.object({ n: z.number().optional(), e: z.string().max(300).optional() }).nullable().optional(),
          hutk: z.string().max(100).optional(),
          gaClientId: z.string().max(100).optional(),
          gclAw: z.string().max(300).optional(),
          gclGb: z.string().max(300).optional(),
        })
        .optional(),
    })
    .optional(),
})

type Body = z.infer<typeof bodySchema>

const REQUIRED: Record<LeadFormType, string[]> = {
  contact: ['firstname', 'email', 'company', 'country'],
  lead_magnet: ['firstname', 'email', 'company', 'country'],
  newsletter: ['email'],
  campaign: ['email'],
}

/** Minimum time between render and submit before we treat it as a bot. */
const MIN_FILL_MS: Record<LeadFormType, number> = {
  contact: 2500,
  lead_magnet: 2500,
  campaign: 2500,
  newsletter: 1500,
}

/** Forms that always render the Turnstile widget (token required when enabled). */
const TURNSTILE_REQUIRED: ReadonlySet<LeadFormType> = new Set(['contact', 'lead_magnet', 'campaign'])

/** Newsletter sign-ups keep only these fields (no gated asset, no custom HubSpot form). */
const NEWSLETTER_FIELDS: ReadonlySet<string> = new Set(['email', 'firstname'])

const THANK_YOU_TYPE: Record<LeadFormType, string> = {
  contact: 'contact',
  lead_magnet: 'download',
  newsletter: 'newsletter',
  campaign: 'campaign',
}

const emailSchema = z.email()

function json(result: LeadSubmitResult, status = 200) {
  return NextResponse.json(result, { status, headers: { 'Cache-Control': 'no-store' } })
}

function fail(error: string, status = 400, fieldErrors?: Record<string, string[]>) {
  return json({ ok: false, error, ...(fieldErrors ? { fieldErrors } : {}) }, status)
}

function redirectFor(formType: LeadFormType, leadId: string, extra: Record<string, string | undefined> = {}) {
  const qs = new URLSearchParams({ lid: leadId })
  for (const [k, v] of Object.entries(extra)) if (v) qs.set(k, v)
  return `/thank-you/${THANK_YOU_TYPE[formType]}?${qs.toString()}`
}

function clean(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim()
}

function sanitiseTouch(raw: Record<string, unknown> | null | undefined, prefix: 'ft' | 'lt'): Record<string, string> {
  const out: Record<string, string> = {}
  if (!raw) return out
  const keys: Array<keyof Touch> = [...UTM_KEYS, ...CLICK_ID_KEYS, 'landing_page', 'referrer']
  for (const k of keys) {
    const v = raw[k]
    if (typeof v === 'string' && v.trim()) out[`${prefix}_${k}`] = clean(v).slice(0, k === 'landing_page' ? 500 : 300)
  }
  if (typeof raw.ts === 'string') out[`${prefix}_timestamp`] = clean(raw.ts).slice(0, 40)
  return out
}

function firstTouchSource(ft: Record<string, unknown> | null | undefined): string {
  if (!ft) return '(unknown)'
  const s = (k: string) => (typeof ft[k] === 'string' ? (ft[k] as string) : undefined)
  if (s('utm_source')) return `${s('utm_source')} / ${s('utm_medium') ?? '(none)'}${s('utm_campaign') ? ` / ${s('utm_campaign')}` : ''}`
  if (s('gclid') || s('gbraid') || s('wbraid')) return 'google / cpc (click id)'
  if (s('msclkid')) return 'bing / cpc (click id)'
  if (s('li_fat_id')) return 'linkedin / paid (click id)'
  if (s('fbclid')) return 'meta / paid (click id)'
  if (s('referrer')) return `referral: ${s('referrer')}`
  return '(direct)'
}

function safeUrl(raw: string | undefined | null): URL | undefined {
  if (!raw) return undefined
  try {
    const u = new URL(raw)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u : undefined
  } catch {
    return undefined
  }
}

export async function POST(req: NextRequest) {
  // --- parse -------------------------------------------------------------
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) {
    return fail('Invalid content type', 415)
  }
  const raw = await req.text()
  if (raw.length > MAX_BODY_BYTES) return fail('Request too large', 413)

  let parsedJson: unknown
  try {
    parsedJson = JSON.parse(raw)
  } catch {
    return fail('Invalid request')
  }

  const parsed = bodySchema.safeParse(parsedJson)
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error)
    const consentIssue = parsed.error.issues.find((i) => i.path[0] === 'consent')
    return fail(consentIssue ? 'Please accept the privacy notice to continue.' : 'Please check the form and try again.', 400, flat.fieldErrors as Record<string, string[]>)
  }
  const body: Body = parsed.data
  const formType = body.formType
  const ip = getClientIp(req.headers)
  const leadId = crypto.randomUUID()

  // --- anti-spam: quiet rejections look like success ------------------------
  const tooFast = Date.now() - body.renderedAt < MIN_FILL_MS[formType]
  if ((body.hp && body.hp.trim()) || tooFast) {
    console.warn(`[lead-spam] ${JSON.stringify({ reason: body.hp ? 'honeypot' : 'too_fast', formType, ip })}`)
    return json({ ok: true, leadId, redirectTo: redirectFor(formType, leadId) })
  }

  const { allowed } = await checkRateLimit(ip)
  if (!allowed) {
    return fail('Too many submissions. Please wait a few minutes and try again.', 429)
  }

  if (turnstileEnabled()) {
    const token = body.turnstileToken?.trim()
    if (!token && TURNSTILE_REQUIRED.has(formType)) {
      return fail('Please complete the security check and try again.', 400, {
        turnstile: ['Verification required'],
      })
    }
    if (token && !(await verifyTurnstile(token, ip))) {
      return fail('Security check failed. Please try again.', 400, { turnstile: ['Verification failed'] })
    }
  }

  // --- fields ---------------------------------------------------------------
  const fields: Record<string, string> = {}
  const fieldErrors: Record<string, string[]> = {}
  let count = 0
  for (const [name, value] of Object.entries(body.fields)) {
    if (!FIELD_NAME.test(name) || /^(ft|lt)_/.test(name)) continue
    if (formType === 'newsletter' && !NEWSLETTER_FIELDS.has(name)) continue
    if (++count > 40) break
    const v = clean(value).slice(0, LONG_FIELDS.has(name) ? 5000 : 500)
    if (v) fields[name] = v
  }

  for (const name of REQUIRED[formType]) {
    if (!fields[name]) fieldErrors[name] = ['This field is required']
  }
  if (fields.email) {
    fields.email = fields.email.toLowerCase()
    if (!emailSchema.safeParse(fields.email).success || fields.email.length > 254) {
      fieldErrors.email = ['Please enter a valid email address']
    } else if (isDisposableEmail(fields.email)) {
      fieldErrors.email = ['Please use your work email address']
    }
  }
  for (const f of NAME_FIELDS) {
    if (fields[f] && LINKISH.test(fields[f])) fieldErrors[f] = ['Links are not allowed here']
  }
  if (fields.phone && !/^[+()\d\s.-]{6,25}$/.test(fields.phone)) {
    fieldErrors.phone = ['Please enter a valid phone number']
  }

  let asset: (typeof leadMagnets)[number] | undefined
  if (formType === 'lead_magnet') {
    asset = leadMagnets.find((a) => a.id === body.assetId)
    if (!asset) fieldErrors.assetId = ['Unknown resource']
  } else if (formType === 'campaign' && body.assetId) {
    // Campaign pages with an Offer (lead magnet) deliver the file too; an unknown id is ignored, not an error.
    asset = leadMagnets.find((a) => a.id === body.assetId)
  }

  if (Object.keys(fieldErrors).length) {
    return fail('Please check the highlighted fields.', 400, fieldErrors)
  }

  // --- idempotency ------------------------------------------------------------
  const duplicateOf = await claimIdempotency(
    // Include every field value: only identical double-submits collapse; a corrected resubmit is a new lead.
    [fields.email ?? '', formType, body.assetId ?? '', body.campaignId ?? '', JSON.stringify(fields)],
    leadId,
  )
  if (duplicateOf) {
    let dl: string | undefined
    if (asset) {
      try {
        dl = signDownloadToken(asset.id)
      } catch (err) {
        console.error('[lead] cannot sign download token', err)
      }
    }
    return json({
      ok: true,
      leadId: duplicateOf,
      redirectTo: redirectFor(formType, duplicateOf, { dl, cid: body.campaignId }),
    })
  }

  // --- enrich -----------------------------------------------------------------
  const country = findCountry(fields.country)
  if (country) {
    fields.country = country.label
    fields.target_market = country.market
  }
  const geo = getGeoCountry(req.headers)
  const desk: SalesDesk =
    country?.desk ?? (geo === 'IN' ? 'india' : geo && findCountry(geo) ? 'gcc' : 'other')

  const freeEmail = fields.email ? isFreeEmail(fields.email) : false
  const attribution = body.meta?.attribution
  const pageUrl = safeUrl(body.meta?.pageUri) ?? safeUrl(req.headers.get('referer'))
  const ft = sanitiseTouch(attribution?.ft ?? null, 'ft')
  const lt = sanitiseTouch(attribution?.lt ?? null, 'lt')
  if (!lt.lt_gclid && attribution?.gclAw) lt.lt_gclid = clean(attribution.gclAw).slice(0, 300)
  if (!lt.lt_gbraid && attribution?.gclGb) lt.lt_gbraid = clean(attribution.gclGb).slice(0, 300)

  const hutkCandidate = attribution?.hutk || req.cookies.get('hubspotutk')?.value
  const hutk = hutkCandidate && /^[a-f0-9]{32}$/i.test(hutkCandidate) ? hutkCandidate : undefined

  const hubspotFields: Record<string, string> = {
    ...fields,
    ...ft,
    ...lt,
    lead_id: leadId,
    lead_form_type: formType,
    free_email_flag: freeEmail ? 'true' : 'false',
  }
  if (body.campaignId) hubspotFields.lead_campaign_id = body.campaignId
  if (body.variantId) hubspotFields.lead_variant_id = body.variantId
  if (asset) hubspotFields.lead_magnet_asset = asset.id
  if (pageUrl) hubspotFields.conversion_page = `${pageUrl.pathname}`.slice(0, 300)
  if (attribution?.gaClientId && /^\d+\.\d+$/.test(attribution.gaClientId)) {
    hubspotFields.ga_client_id = attribution.gaClientId
  }
  if (attribution?.session?.n) hubspotFields.pages_viewed_before_lead = String(Math.floor(attribution.session.n))

  // --- backup BEFORE HubSpot ------------------------------------------------
  const record = {
    leadId,
    receivedAt: new Date().toISOString(),
    formType,
    desk,
    fields: hubspotFields,
    consent: body.consent,
    pageUri: pageUrl?.toString(),
    pageTitle: body.meta?.pageTitle,
    ip,
    geo,
  }
  await backupLead(record)

  // --- HubSpot ----------------------------------------------------------------
  // A client-supplied HubSpot form GUID is honoured only for Contentful campaign forms (and, when
  // HUBSPOT_CAMPAIGN_FORM_GUIDS is set, only for GUIDs on that allowlist).
  const formGuid = resolveFormGuid(formType, formType === 'campaign' ? body.formGuid : undefined)
  let hubspotOk = false
  if (!formGuid) {
    console.error(`[lead] HubSpot form GUID not configured for ${formType}; lead ${leadId} kept in backup only`)
  } else {
    const result = await submitHubSpotForm({
      formGuid,
      fields: hubspotFields,
      context: {
        hutk,
        ipAddress: ip,
        pageUri: pageUrl?.toString(),
        pageName: body.meta?.pageTitle,
      },
      consent: {
        processingText: formType === 'newsletter' ? CONSENT_TEXT.newsletter : CONSENT_TEXT.processing,
        marketing: body.consent.marketing,
        marketingText: CONSENT_TEXT.marketing,
      },
    })
    hubspotOk = result.ok
    if (!result.ok) {
      console.error(`[lead] HubSpot submit failed for ${leadId}: ${result.status} ${result.error}`)
    } else if (result.droppedFields.length) {
      console.warn(
        `[lead] HubSpot form ${formGuid} accepted ${leadId} without: ${result.droppedFields.join(', ')} — add these hidden fields to the form`,
      )
    }
    await recordLeadOutcome(leadId, {
      hubspot: result.ok ? 'ok' : 'failed',
      status: result.ok ? 200 : result.status,
      dropped: result.droppedFields,
    })
  }

  // --- notifications (non-blocking) ----------------------------------------------
  after(() =>
    notifyLead({
      leadId,
      desk,
      formType,
      name: [fields.firstname, fields.lastname].filter(Boolean).join(' ') || fields.email || '(no name)',
      email: fields.email ?? '',
      company: fields.company,
      country: fields.country,
      product: fields.product_interest,
      timeline: fields.implementation_timeline,
      campaignId: body.campaignId,
      asset: asset?.title,
      page: pageUrl ? pageUrl.pathname + pageUrl.search : undefined,
      firstTouchSource: firstTouchSource(attribution?.ft),
      freeEmail,
      hubspotOk,
    }),
  )

  // --- respond ----------------------------------------------------------------
  let dl: string | undefined
  if (asset) {
    try {
      dl = signDownloadToken(asset.id)
    } catch (err) {
      console.error('[lead] cannot sign download token (set DOWNLOAD_SIGNING_SECRET)', err)
    }
  }

  return json({
    ok: true,
    leadId,
    redirectTo: redirectFor(formType, leadId, { dl, cid: body.campaignId }),
  })
}
