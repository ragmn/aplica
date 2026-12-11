/**
 * HubSpot Forms v3 submission (server only).
 *
 * Config comes from env only — no hardcoded portal or form GUIDs:
 *   HUBSPOT_PORTAL_ID, HUBSPOT_CONTACT_FORM_GUID, HUBSPOT_LEAD_MAGNET_FORM_GUID,
 *   HUBSPOT_NEWSLETTER_FORM_GUID, HUBSPOT_SUBSCRIPTION_TYPE_ID, HUBSPOT_FORMS_ENDPOINT.
 *
 * Forms v3 rejects any field that is not on the HubSpot form
 * (FIELD_NOT_IN_FORM_DEFINITION). We retry once without the flagged fields so a
 * half-configured HubSpot form never loses a lead, and log what is missing.
 */

import type { LeadFormType } from '@/lib/leads/types'

const DEFAULT_ENDPOINT = 'https://api.hsforms.com/submissions/v3/integration/submit'

/** Standard HubSpot contact properties that exist on every portal. */
export const CORE_FIELDS = [
  'firstname',
  'lastname',
  'email',
  'phone',
  'mobilephone',
  'company',
  'jobtitle',
  'country',
  'message',
] as const

export interface HubSpotContext {
  hutk?: string
  ipAddress?: string
  pageUri?: string
  pageName?: string
}

export interface HubSpotSubmission {
  formGuid: string
  fields: Record<string, string>
  context: HubSpotContext
  consent: {
    /** Notice shown next to the submit button. */
    processingText: string
    /** Marketing opt-in (only sent when HUBSPOT_SUBSCRIPTION_TYPE_ID is set). */
    marketing: boolean
    marketingText: string
  }
}

export type HubSpotResult =
  | { ok: true; droppedFields: string[]; retried: boolean }
  | { ok: false; status: number; error: string; droppedFields: string[] }

export function getPortalId(): string | undefined {
  return process.env.HUBSPOT_PORTAL_ID?.trim() || undefined
}

const GUID_RE = /^[0-9a-f-]{36}$/i

/** Resolve the form GUID: explicit (campaign) → env per form type → contact form. */
export function resolveFormGuid(formType: LeadFormType, explicit?: string): string | undefined {
  if (explicit && GUID_RE.test(explicit)) {
    const allow = (process.env.HUBSPOT_CAMPAIGN_FORM_GUIDS ?? '')
      .split(',')
      .map((g) => g.trim().toLowerCase())
      .filter(Boolean)
    if (!allow.length || allow.includes(explicit.toLowerCase())) return explicit
  }
  const byType: Record<LeadFormType, string | undefined> = {
    contact: process.env.HUBSPOT_CONTACT_FORM_GUID,
    lead_magnet: process.env.HUBSPOT_LEAD_MAGNET_FORM_GUID,
    newsletter: process.env.HUBSPOT_NEWSLETTER_FORM_GUID,
    campaign: process.env.HUBSPOT_CAMPAIGN_FORM_GUID,
  }
  const candidate = byType[formType]?.trim() || process.env.HUBSPOT_CONTACT_FORM_GUID?.trim()
  return candidate && GUID_RE.test(candidate) ? candidate : undefined
}

function buildBody(sub: HubSpotSubmission, fields: Record<string, string>) {
  const subscriptionTypeId = Number(process.env.HUBSPOT_SUBSCRIPTION_TYPE_ID)
  const consent: Record<string, unknown> = {
    consentToProcess: true,
    text: sub.consent.processingText,
  }
  if (Number.isFinite(subscriptionTypeId) && subscriptionTypeId > 0) {
    consent.communications = [
      {
        value: sub.consent.marketing,
        subscriptionTypeId,
        text: sub.consent.marketingText,
      },
    ]
  }

  const context: Record<string, string> = {}
  for (const [k, v] of Object.entries(sub.context)) if (v) context[k] = v

  return {
    submittedAt: Date.now(),
    fields: Object.entries(fields)
      .filter(([, v]) => v !== undefined && v !== null && String(v).length > 0)
      .map(([name, value]) => ({ objectTypeId: '0-1', name, value: String(value) })),
    context,
    legalConsentOptions: { consent },
  }
}

interface HubSpotErrorBody {
  message?: string
  errors?: Array<{ message?: string; errorType?: string }>
}

/** Extract field names flagged FIELD_NOT_IN_FORM_DEFINITION. null = flagged but unparseable. */
function fieldsNotInForm(body: HubSpotErrorBody | null): string[] | null | undefined {
  const errs = body?.errors?.filter((e) => e.errorType === 'FIELD_NOT_IN_FORM_DEFINITION') ?? []
  if (!errs.length) return undefined
  const names = new Set<string>()
  for (const e of errs) {
    const m = e.message?.match(/fields\.([a-zA-Z0-9_]+)/)
    if (m) names.add(m[1])
  }
  return names.size ? [...names] : null
}

async function post(
  url: string,
  body: unknown,
): Promise<{ status: number; ok: boolean; json: HubSpotErrorBody | null; text: string }> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
    cache: 'no-store',
  })
  const text = await res.text()
  let json: HubSpotErrorBody | null = null
  try {
    json = text ? (JSON.parse(text) as HubSpotErrorBody) : null
  } catch {
    json = null
  }
  return { status: res.status, ok: res.ok, json, text }
}

/**
 * Submit to HubSpot Forms v3. Never throws; returns a result the caller logs.
 */
export async function submitHubSpotForm(sub: HubSpotSubmission): Promise<HubSpotResult> {
  const portalId = getPortalId()
  if (!portalId) {
    return { ok: false, status: 0, error: 'HUBSPOT_PORTAL_ID not configured', droppedFields: [] }
  }
  const endpoint = (process.env.HUBSPOT_FORMS_ENDPOINT?.trim() || DEFAULT_ENDPOINT).replace(/\/+$/, '')
  const url = `${endpoint}/${encodeURIComponent(portalId)}/${encodeURIComponent(sub.formGuid)}`

  try {
    const first = await post(url, buildBody(sub, sub.fields))
    if (first.ok) return { ok: true, droppedFields: [], retried: false }

    const flagged = first.status === 400 ? fieldsNotInForm(first.json) : undefined
    if (flagged === undefined) {
      return { ok: false, status: first.status, error: first.text.slice(0, 2000), droppedFields: [] }
    }

    // Retry once: drop the flagged fields, or keep only core fields if we
    // could not tell which ones were rejected.
    const core = new Set<string>(CORE_FIELDS)
    const retryFields: Record<string, string> = {}
    const dropped: string[] = []
    for (const [k, v] of Object.entries(sub.fields)) {
      const keep = flagged === null ? core.has(k) : !flagged.includes(k)
      if (keep) retryFields[k] = v
      else dropped.push(k)
    }
    console.warn(
      `[hubspot] form ${sub.formGuid} is missing properties; retrying without: ${dropped.join(', ')}`,
    )

    const second = await post(url, buildBody(sub, retryFields))
    if (second.ok) return { ok: true, droppedFields: dropped, retried: true }
    return { ok: false, status: second.status, error: second.text.slice(0, 2000), droppedFields: dropped }
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: err instanceof Error ? err.message : String(err),
      droppedFields: [],
    }
  }
}
