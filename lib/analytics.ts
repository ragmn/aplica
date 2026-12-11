/**
 * Typed dataLayer helpers. Client-safe: every function is a no-op on the server.
 *
 * All vendor tags (GA4, Google Ads, LinkedIn, Microsoft UET, Clarity, HubSpot)
 * live in GTM and listen to these events. The event contract is documented in
 * marketing/measurement-plan.md; keep the two in sync.
 */

import { markets } from '@/data/company'

export type AnalyticsEventName =
  | 'cta_click'
  | 'form_start'
  | 'form_submit'
  | 'form_error'
  | 'generate_lead'
  | 'book_meeting'
  | 'click_call'
  | 'click_whatsapp'
  | 'click_email'
  | 'lead_magnet_download'
  | 'newsletter_signup'
  | 'scroll_depth'
  | 'web_vitals'

type DataLayerObject = Record<string, unknown>

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

function getDataLayer(): unknown[] | null {
  if (typeof window === 'undefined') return null
  window.dataLayer = window.dataLayer || []
  return window.dataLayer
}

/**
 * Push an event to the dataLayer. `page_type` and `page_path` are added
 * automatically unless supplied.
 */
export function track(
  event: AnalyticsEventName | (string & {}),
  params?: Record<string, unknown>,
): void {
  const dl = getDataLayer()
  if (!dl) return
  try {
    const pathname = window.location.pathname
    dl.push({
      event,
      page_type: getPageType(pathname),
      page_path: pathname,
      ...params,
    } satisfies DataLayerObject)
  } catch {
    // never let analytics break the page
  }
}

export interface EnhancedConversionUserData {
  email?: string
  phone?: string
  firstName?: string
  lastName?: string
  /** ISO 3166-1 alpha-2, e.g. AE */
  country?: string
}

/** Normalise a phone number to E.164-ish (+ and digits only). */
export function normalisePhone(phone?: string): string | undefined {
  if (!phone) return undefined
  const trimmed = phone.trim()
  const digits = trimmed.replace(/[^\d]/g, '')
  if (digits.length < 7) return undefined
  if (trimmed.startsWith('+')) return `+${digits}`
  // 00971… → +971…
  if (trimmed.startsWith('00')) return `+${digits.slice(2)}`
  // Without a country code we cannot build E.164 reliably (local 05x / 0xx numbers).
  if (!digits.startsWith('0') && digits.length >= 10) return `+${digits}`
  return undefined
}

/**
 * Push user-provided data for Google Ads Enhanced Conversions for Leads.
 * Values are sent unhashed; the GTM User-Provided Data variable hashes them
 * (SHA-256) before they leave the browser. Must be pushed BEFORE the
 * generate_lead event. Requires ad_user_data consent (GTM handles gating).
 */
export function setUserDataForEC(data: EnhancedConversionUserData): void {
  const dl = getDataLayer()
  if (!dl) return
  const userData: Record<string, unknown> = {}
  if (data.email) userData.email = data.email.trim().toLowerCase()
  const phone = normalisePhone(data.phone)
  if (phone) userData.phone_number = phone
  const address: Record<string, string> = {}
  if (data.firstName) address.first_name = data.firstName.trim().toLowerCase()
  if (data.lastName) address.last_name = data.lastName.trim().toLowerCase()
  if (data.country) address.country = data.country.trim().toUpperCase()
  if (Object.keys(address).length) userData.address = address
  if (!Object.keys(userData).length) return
  try {
    dl.push({ user_data: userData })
  } catch {
    /* noop */
  }
}

/** Clear user_data from the GTM data model after the conversion fired. */
export function clearUserDataForEC(): void {
  const dl = getDataLayer()
  if (!dl) return
  try {
    dl.push({ user_data: undefined })
  } catch {
    /* noop */
  }
}

export type PageType =
  | 'home'
  | 'solution'
  | 'industry'
  | 'country'
  | 'case_study'
  | 'insight'
  | 'lp'
  | 'contact'
  | 'thank_you'
  | 'about'
  | 'hire'
  | 'legal'
  | 'other'

const countrySlugs: ReadonlySet<string> = new Set(markets.map((m) => m.slug))

/** Infer the page_type dimension from a pathname. */
export function getPageType(pathname: string): PageType {
  const p = (pathname || '/').toLowerCase().replace(/\/+$/, '') || '/'
  if (p === '/') return 'home'
  const first = p.split('/')[1] ?? ''
  switch (first) {
    case 'solutions':
      return 'solution'
    case 'industries':
      return 'industry'
    case 'case-studies':
      return 'case_study'
    case 'insights':
      return 'insight'
    case 'lp':
      return 'lp'
    case 'contact':
      return 'contact'
    case 'thank-you':
      return 'thank_you'
    case 'about':
      return 'about'
    case 'hire':
      return 'hire'
    case 'privacy':
    case 'terms':
    case 'cookies':
      return 'legal'
    default:
      return countrySlugs.has(first) ? 'country' : 'other'
  }
}

/**
 * Notional lead values (USD) for generate_lead, used by Google Ads until
 * offline conversions (MQL/SQL) from HubSpot take over. OWNER-CONFIRM.
 */
export const LEAD_VALUES_USD: Record<string, number> = {
  finance_operations: 300,
  upgrade_migration: 200,
  crm_customer_engagement: 150,
  business_central: 100,
  e_invoicing_compliance: 100,
  support_amc: 50,
  not_sure: 80,
  default_contact: 80,
  lead_magnet: 20,
  campaign: 80,
}

export function leadValue(formType: string, productInterest?: string): number {
  if (formType === 'newsletter') return 0
  if (formType === 'lead_magnet') return LEAD_VALUES_USD.lead_magnet
  if (productInterest && productInterest in LEAD_VALUES_USD) return LEAD_VALUES_USD[productInterest]
  return formType === 'campaign' ? LEAD_VALUES_USD.campaign : LEAD_VALUES_USD.default_contact
}
