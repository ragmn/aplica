/**
 * Client-side lead submission + shared form option lists.
 *
 * This module has no top-level browser access, so the option constants can be
 * imported by server code too (the /api/lead route uses them for mapping).
 */

import { markets, type MarketCode } from '@/data/company'
import type { LeadFormType, LeadSubmitInput, LeadSubmitResult } from '@/lib/leads/types'
import { getAttributionPayload, type AttributionPayload } from '@/lib/attribution'
import { leadValue, track } from '@/lib/analytics'

// ---------------------------------------------------------------------------
// Booking link: HubSpot Meetings → Calendly (transition) → /contact

export const BOOKING_URL =
  process.env.NEXT_PUBLIC_MEETINGS_URL || process.env.NEXT_PUBLIC_CALENDLY_URL || '/contact'

export const BOOKING_IS_EXTERNAL = /^https?:\/\//.test(BOOKING_URL)

// ---------------------------------------------------------------------------
// Consent wording. Shown in the forms AND sent to HubSpot legalConsentOptions,
// so it must stay identical in both places. LEGAL REVIEW REQUIRED.

const PROCESSING_LEAD =
  'By submitting this form, you agree that Aplica Technologies may store and process your details to respond to your enquiry, as described in our'

export const CONSENT_TEXT = {
  /** Same sentence as `processing`, minus "Privacy Policy." so forms can render it as a link. */
  processingLead: PROCESSING_LEAD,
  processing: `${PROCESSING_LEAD} Privacy Policy.`,
  marketing:
    'Send me Dynamics 365 insights, event invitations and offers from Aplica Technologies. I can unsubscribe at any time.',
  newsletter:
    'By subscribing, you agree to receive Dynamics 365 insights from Aplica Technologies. You can unsubscribe at any time. See our Privacy Policy.',
} as const

// ---------------------------------------------------------------------------
// Option lists. `value` = HubSpot enumeration internal value (see
// marketing/hubspot-setup.md); `label` = what the visitor sees.

export interface CountryOption {
  /** ISO 3166-1 alpha-2, or 'OTHER' */
  code: MarketCode | 'OTHER'
  /** Sent to the HubSpot standard `country` property */
  label: string
  /** Sent to the custom `target_market` property */
  market: string
  /** Sales desk for routing */
  desk: 'gcc' | 'india' | 'other'
}

export const COUNTRY_OPTIONS: CountryOption[] = [
  ...markets.map((m) => ({
    code: m.code,
    label: m.name,
    market: m.short,
    desk: (m.code === 'IN' ? 'india' : 'gcc') as CountryOption['desk'],
  })),
  { code: 'OTHER', label: 'Other', market: 'Other', desk: 'other' },
]

export function findCountry(value: string | undefined): CountryOption | undefined {
  if (!value) return undefined
  const v = value.trim().toLowerCase()
  return COUNTRY_OPTIONS.find(
    (c) => c.code.toLowerCase() === v || c.label.toLowerCase() === v || c.market.toLowerCase() === v,
  )
}

export const PRODUCT_INTEREST_OPTIONS = [
  { value: 'business_central', label: 'Dynamics 365 Business Central' },
  { value: 'finance_operations', label: 'Dynamics 365 Finance & Operations' },
  { value: 'crm_customer_engagement', label: 'CRM / Customer Engagement' },
  { value: 'upgrade_migration', label: 'Upgrade / migration (NAV, GP, AX)' },
  { value: 'e_invoicing_compliance', label: 'E-invoicing / compliance' },
  { value: 'support_amc', label: 'Support / AMC' },
  { value: 'not_sure', label: 'Not sure yet' },
] as const

export const CURRENT_ERP_OPTIONS = [
  { value: 'tally', label: 'Tally' },
  { value: 'zoho', label: 'Zoho' },
  { value: 'sap_business_one', label: 'SAP Business One' },
  { value: 'quickbooks', label: 'QuickBooks' },
  { value: 'sage', label: 'Sage' },
  { value: 'dynamics_nav', label: 'Dynamics NAV' },
  { value: 'dynamics_gp', label: 'Dynamics GP' },
  { value: 'dynamics_ax', label: 'Dynamics AX' },
  { value: 'odoo', label: 'Odoo' },
  { value: 'oracle_netsuite', label: 'Oracle / NetSuite' },
  { value: 'excel_none', label: 'Excel / no ERP' },
  { value: 'other', label: 'Other' },
] as const

export const TIMELINE_OPTIONS = [
  { value: '0_3_months', label: '0–3 months' },
  { value: '3_6_months', label: '3–6 months' },
  { value: '6_12_months', label: '6–12 months' },
  { value: '12_plus_months', label: '12+ months' },
] as const

// ---------------------------------------------------------------------------
// Wire format (superset of LeadSubmitInput)

export interface LeadRequestMeta {
  pageUri?: string
  pageTitle?: string
  attribution?: AttributionPayload
}

export type LeadRequestBody = LeadSubmitInput & { meta?: LeadRequestMeta }

// ---------------------------------------------------------------------------
// Conversion stash: written on success, consumed once by ThankYouTracker on
// the thank-you page (Enhanced Conversions user data + generate_lead params).

export const LEAD_STASH_KEY = 'apl_lead_stash'

export interface LeadStash {
  leadId: string
  formType: LeadFormType
  campaignId?: string
  variantId?: string
  assetId?: string
  productInterest?: string
  market?: string
  value: number
  userData: {
    email?: string
    phone?: string
    firstName?: string
    lastName?: string
    country?: string
  }
}

/**
 * Submit a lead to /api/lead. Attaches attribution cookies, page context and
 * fires form_submit / form_error. On success the caller should
 * `router.push(result.redirectTo)`; the thank-you page fires generate_lead.
 */
export async function submitLead(input: LeadSubmitInput): Promise<LeadSubmitResult> {
  const formId = `${input.formType}${input.assetId ? `:${input.assetId}` : ''}`
  track('form_submit', {
    form_type: input.formType,
    form_id: formId,
    campaign_id: input.campaignId,
    variant_id: input.variantId,
  })

  let attribution: AttributionPayload | undefined
  try {
    attribution = getAttributionPayload()
  } catch {
    attribution = undefined
  }

  const body: LeadRequestBody = {
    ...input,
    meta: {
      pageUri: typeof window !== 'undefined' ? window.location.href.slice(0, 2000) : undefined,
      pageTitle: typeof document !== 'undefined' ? document.title.slice(0, 300) : undefined,
      attribution,
    },
  }

  let result: LeadSubmitResult
  try {
    const res = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const json = (await res.json().catch(() => null)) as LeadSubmitResult | null
    if (!json || typeof json !== 'object' || !('ok' in json)) {
      result = { ok: false, error: 'Something went wrong. Please try again.' }
    } else {
      result = json
    }
    if (!res.ok && result.ok) {
      result = { ok: false, error: 'Something went wrong. Please try again.' }
    }
    if (!result.ok) {
      track('form_error', {
        form_type: input.formType,
        form_id: formId,
        error_type: res.status === 429 ? 'rate_limited' : result.fieldErrors ? 'validation' : `http_${res.status}`,
      })
    }
  } catch {
    track('form_error', { form_type: input.formType, form_id: formId, error_type: 'network' })
    return { ok: false, error: 'We could not reach our server. Please check your connection and try again.' }
  }

  if (result.ok) {
    const f = input.fields
    const country = findCountry(f.country)
    const stash: LeadStash = {
      leadId: result.leadId,
      formType: input.formType,
      campaignId: input.campaignId,
      variantId: input.variantId,
      assetId: input.assetId,
      productInterest: f.product_interest || undefined,
      market: country?.market,
      value: leadValue(input.formType, f.product_interest),
      userData: {
        email: f.email,
        phone: f.phone || f.mobilephone,
        firstName: f.firstname,
        lastName: f.lastname,
        country: country && country.code !== 'OTHER' ? country.code : undefined,
      },
    }
    try {
      window.sessionStorage.setItem(LEAD_STASH_KEY, JSON.stringify(stash))
    } catch {
      /* storage blocked: thank-you page simply skips the conversion push */
    }
  }

  return result
}

/** Split "Jane van der Berg" → { firstname: 'Jane', lastname: 'van der Berg' }. */
export function splitName(full: string): { firstname: string; lastname: string } {
  const parts = full.trim().replace(/\s+/g, ' ').split(' ')
  const firstname = parts.shift() ?? ''
  return { firstname, lastname: parts.join(' ') }
}

/** Fire form_start once per form instance (call from onFocusCapture). */
export function createFormStartTracker(formType: LeadFormType, formId: string, formLocation?: string) {
  let fired = false
  return () => {
    if (fired) return
    fired = true
    track('form_start', { form_type: formType, form_id: formId, form_location: formLocation })
  }
}
