/**
 * CMS-agnostic campaign landing-page model.
 *
 * The app (routes, components) only ever sees these types. Each CMS adapter
 * (lib/cms/contentful.ts today; a Sanity adapter could implement the same
 * `CmsAdapter` interface) maps its own response shape into them.
 */

export type CampaignStatus = 'draft' | 'live' | 'paused' | 'expired'

export const CAMPAIGN_MARKETS = ['UAE', 'KSA', 'Qatar', 'Oman', 'Kuwait', 'Bahrain', 'GCC', 'India'] as const
export type CampaignMarket = (typeof CAMPAIGN_MARKETS)[number]

export const CAMPAIGN_PRODUCTS = [
  'BC',
  'F&O',
  'CRM',
  'Upgrade',
  'E-invoicing',
  'Support',
  'Copilot/AI',
  'Power Platform',
] as const
export type CampaignProduct = (typeof CAMPAIGN_PRODUCTS)[number]

export type CampaignAudience = 'SMB' | 'Mid-market' | 'Enterprise'

/** Contentful `campaignPage.pageType` values → `lp_type` dataLayer value. */
export const CAMPAIGN_PAGE_TYPES = {
  'Landing page': 'landing_page',
  'Webinar / event': 'webinar_event',
  'Resource download': 'resource_download',
  'Offer / assessment': 'offer_assessment',
} as const
export type CampaignPageType = keyof typeof CAMPAIGN_PAGE_TYPES
/** Analytics value of the page type (dataLayer `lp_type`). */
export type CampaignPageTypeParam = (typeof CAMPAIGN_PAGE_TYPES)[CampaignPageType]

/**
 * What a call-to-action does:
 * - form: scroll to the page's lead form (#lp-form)
 * - meeting: open the booking link (formConfig.meetingsUrl → NEXT_PUBLIC_MEETINGS_URL → /contact)
 * - whatsapp: open WhatsApp for the regional office with a campaign-tagged prefill
 * - call: tel: link to the regional office
 * - url: go to `url` (site path or https URL)
 */
export type CtaAction = 'form' | 'meeting' | 'whatsapp' | 'call' | 'url'

export interface CmsCta {
  label: string
  action: CtaAction
  url?: string
}

export interface CmsImage {
  url: string
  alt: string
  width?: number
  height?: number
}

/** Rich-text node tree (Contentful's document shape; other CMSs convert to it). */
export interface RichTextNode {
  nodeType: string
  value?: string
  marks?: { type: string }[]
  data?: Record<string, unknown>
  content?: RichTextNode[]
}

export interface CmsSeo {
  title: string
  description: string
  /** Defaults to true: paid LPs stay out of search unless an editor turns this off. */
  noindex: boolean
  canonical?: string
  ogImage?: CmsImage
}

export interface CmsHero {
  eyebrow?: string
  headline: string
  subheadline?: string
  bullets: string[]
  primaryCta?: CmsCta
  secondaryCta?: CmsCta
  trustLine?: string
  /** Render the lead form beside the hero (default true when the page has a form). */
  showForm: boolean
  image?: CmsImage
}

export type FormFieldType = 'text' | 'email' | 'tel' | 'select' | 'textarea' | 'checkbox' | 'hidden'

export interface CmsFormField {
  /** HubSpot internal property name, e.g. firstname, email, company, country. */
  name: string
  label: string
  type: FormFieldType
  required: boolean
  width: 'full' | 'half'
  placeholder?: string
  options?: { label: string; value: string }[]
  /** Used by hidden fields (and as an initial value for others). */
  defaultValue?: string
  autoComplete?: string
}

export interface CmsFormConfig {
  hubspotFormGuid?: string
  title?: string
  subtitle?: string
  fields: CmsFormField[]
  submitLabel: string
  consentText?: string
  marketingOptInLabel?: string
  /** Site path; used instead of the API's redirect when set. */
  thankYouRoute?: string
  leadValue?: number
  meetingsUrl?: string
}

export interface CmsFaq {
  question: string
  answer: string
}

export interface CmsLeadMagnet {
  /** Must match an id in data/content.ts leadMagnets (file delivery stays on the site). */
  assetId: string
  title: string
  description?: string
  coverImage?: CmsImage
}

export interface PricingPackage {
  name: string
  summary?: string
  /** "From" prices by currency; the page shows the one for its market. */
  priceFrom?: Partial<Record<'USD' | 'AED' | 'SAR' | 'INR', number>>
  priceNote?: string
  features: string[]
  highlighted?: boolean
  ctaLabel?: string
}

interface SectionBase {
  id: string
  title?: string
}

export type CmsSection =
  | (SectionBase & { type: 'painPoints'; eyebrow?: string; intro?: string; items: { title: string; description?: string }[] })
  | (SectionBase & { type: 'stats'; items: { value: string; label: string }[]; footnote?: string })
  | (SectionBase & { type: 'process'; eyebrow?: string; intro?: string; steps: { title: string; description?: string }[] })
  | (SectionBase & { type: 'proof'; intro?: string; badges: string[]; logos: CmsImage[]; footnote?: string })
  | (SectionBase & { type: 'caseStudyRefs'; intro?: string; slugs: string[] })
  | (SectionBase & {
      type: 'testimonial'
      testimonialIds: string[]
      inline?: { quote: string; author: string; role?: string; company?: string }
    })
  | (SectionBase & { type: 'comparisonTable'; intro?: string; columns: string[]; rows: { label: string; cells: string[] }[]; footnote?: string })
  | (SectionBase & { type: 'pricingPackages'; intro?: string; packages: PricingPackage[]; footnote?: string })
  | (SectionBase & { type: 'richText'; document: RichTextNode | null })
  | (SectionBase & { type: 'video'; youtubeId: string; caption?: string })
  | (SectionBase & { type: 'ctaBanner'; intro?: string; primaryCta?: CmsCta; secondaryCta?: CmsCta })
  | (SectionBase & { type: 'leadMagnet'; intro?: string; ctaLabel?: string; leadMagnet?: CmsLeadMagnet })
  | (SectionBase & { type: 'faq'; items: CmsFaq[] })
  | (SectionBase & { type: 'regionalContact'; intro?: string; office: 'auto' | 'uae' | 'india' | 'both'; whatsappText?: string })

export type CmsSectionType = CmsSection['type']

export interface CampaignPage {
  id: string
  internalName: string
  slug: string
  /** = utm_campaign = HubSpot campaign = Google Ads campaign key. */
  campaignId: string
  status: CampaignStatus
  /** What kind of campaign page (default 'Landing page'). */
  pageType: CampaignPageType
  markets: CampaignMarket[]
  product?: CampaignProduct
  audience?: CampaignAudience
  seo: CmsSeo
  hero: CmsHero
  sections: CmsSection[]
  form?: CmsFormConfig
  offer?: CmsLeadMagnet
  faq: CmsFaq[]
  variantOf?: { slug: string; campaignId: string }
  /** variant_id for analytics; 'A' when not set. */
  variantKey: string
  stickyCta: boolean
  /** ISO date (YYYY-MM-DD or full ISO). */
  startDate?: string
  endDate?: string
  redirectTo?: string
  hubspotCampaignId?: string
  /** ISO timestamp of the last publish (or now in preview). */
  updatedAt: string
}

export interface CampaignPageSummary {
  slug: string
  noindex: boolean
  updatedAt: string
}

/** A published page the public can reach (live, or paused/expired → redirect/404). */
export interface CampaignRoute {
  slug: string
  status: CampaignStatus
}

export interface GetCampaignPageOptions {
  /** Read draft content (draft mode / preview API). */
  preview?: boolean
}

export interface CmsAdapter {
  readonly name: string
  isConfigured(preview?: boolean): boolean
  /**
   * null when not found. Throws on transport/API errors, so a build fails (and
   * Netlify keeps the previous deploy) instead of publishing a broken page.
   */
  getCampaignPage(slug: string, opts?: GetCampaignPageOptions): Promise<CampaignPage | null>
  /** Live, in-schedule pages (sitemap). Must not throw. */
  listCampaignPages(): Promise<CampaignPageSummary[]>
  /**
   * Every published live/paused/expired page (generateStaticParams + the runtime
   * unknown-slug check). Throws on API errors; [] when the CMS is not configured.
   */
  listCampaignRoutes(): Promise<CampaignRoute[]>
}
