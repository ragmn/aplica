/**
 * Shared contract between every lead form (contact, lead magnet, newsletter,
 * Contentful campaign forms) and the unified POST /api/lead route.
 */

export type LeadFormType = 'contact' | 'lead_magnet' | 'campaign' | 'newsletter'

export interface LeadConsent {
  /** Consent to process the submitted data (required). */
  process: boolean
  /** Opt-in to marketing communications. */
  marketing: boolean
}

export interface LeadSubmitInput {
  formType: LeadFormType
  /** HubSpot form GUID override (campaign forms from Contentful formConfig). */
  formGuid?: string
  /**
   * Field values keyed by HubSpot internal property name, e.g. firstname,
   * lastname, email, phone, company, jobtitle, country, target_market,
   * product_interest, current_erp, company_size_band, implementation_timeline, message.
   */
  fields: Record<string, string>
  /** Lead magnet id (data/content.ts leadMagnets[].id) for formType 'lead_magnet'. */
  assetId?: string
  campaignId?: string
  variantId?: string
  consent: LeadConsent
  /** Cloudflare Turnstile token (required only when TURNSTILE_SECRET_KEY is set). */
  turnstileToken?: string
  /** Honeypot — must be empty. */
  hp?: string
  /** Epoch ms when the form was rendered (anti-bot time-to-submit check). */
  renderedAt: number
}

export type LeadSubmitResult =
  | {
      ok: true
      leadId: string
      /** Thank-you route to navigate to, e.g. /thank-you/contact?lid=… */
      redirectTo: string
    }
  | {
      ok: false
      error: string
      fieldErrors?: Record<string, string[]>
    }
