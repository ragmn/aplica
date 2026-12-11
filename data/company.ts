/**
 * Single source of truth for company identity, contact details (NAP), markets and
 * headline stats. Every page, component and JSON-LD schema must read from here —
 * never hardcode phone numbers, addresses or stats elsewhere.
 *
 * Company facts, offices and stats were confirmed by the business on 2026-12-11.
 * Only the Microsoft Solutions Partner designation remains unverified (see `credentials`).
 */

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aplicatech.com'

export const company = {
  brand: 'Aplica Technologies',
  shortName: 'Aplica',
  tagline: 'Microsoft Dynamics 365 ERP partner for the GCC and India',
  primaryEmail: 'sales@aplicatech.com',
  privacyEmail: 'privacy@aplicatech.com',
  logoPath: '/logo.png',
  social: {
    linkedin: 'https://www.linkedin.com/company/aplica-tech-global',
    facebook: 'https://www.facebook.com/Aplicatechnologies/',
  },
} as const

export type OfficeId = 'uae' | 'india'

export interface Office {
  id: OfficeId
  label: string
  legalName: string
  street: string
  locality: string
  region?: string
  postalCode?: string
  countryCode: 'AE' | 'IN'
  countryName: string
  /** E.164 without spaces, for tel: links and schema */
  phoneE164: string
  /** Human display format */
  phoneDisplay: string
  /** WhatsApp number in wa.me format (digits only) */
  whatsapp: string
  whatsappDisplay: string
  email: string
  hours: string
  /** Markets this office serves (ISO 3166-1 alpha-2) */
  serves: string[]
}

export const offices: Record<OfficeId, Office> = {
  uae: {
    id: 'uae',
    label: 'Dubai, UAE (GCC headquarters)',
    legalName: 'APLICA Technologies Co LLC',
    street: 'Office No. 401, R 308 Building, Bank Street (next to UBL Bank)',
    locality: 'Dubai',
    countryCode: 'AE',
    countryName: 'United Arab Emirates',
    phoneE164: '+971557932435',
    phoneDisplay: '+971 55 793 2435',
    whatsapp: '971501477210',
    whatsappDisplay: '+971 50 147 7210',
    email: 'sales@aplicatech.com',
    hours: 'Mon–Fri 9:30–18:00 GST',
    serves: ['AE', 'SA', 'QA', 'OM', 'KW', 'BH'],
  },
  india: {
    id: 'india',
    label: 'Bengaluru, India (Delivery centre)',
    legalName: 'Aplica Technologies (India) Private Limited',
    street: '9th Avenue, No. 14, 3rd Cross, NS Iyengar Street, Seshadripuram',
    locality: 'Bengaluru',
    region: 'Karnataka',
    postalCode: '560020',
    countryCode: 'IN',
    countryName: 'India',
    phoneE164: '+918023361469',
    phoneDisplay: '+91 80 2336 1469',
    whatsapp: '917349579596',
    whatsappDisplay: '+91 73495 79596',
    email: 'sales@aplicatech.com',
    hours: 'Mon–Fri 9:30–18:00 IST',
    serves: ['IN'],
  },
}

/** Primary office for global CTAs (header/hero/footer phone). */
export const primaryOffice = offices.uae

export function whatsappLink(office: Office = primaryOffice, text?: string) {
  const base = `https://wa.me/${office.whatsapp}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}

/** Target markets, in priority order. */
export const markets = [
  { code: 'AE', name: 'United Arab Emirates', short: 'UAE', slug: 'uae' },
  { code: 'SA', name: 'Saudi Arabia', short: 'KSA', slug: 'saudi-arabia' },
  { code: 'QA', name: 'Qatar', short: 'Qatar', slug: 'qatar' },
  { code: 'OM', name: 'Oman', short: 'Oman', slug: 'oman' },
  { code: 'KW', name: 'Kuwait', short: 'Kuwait', slug: 'kuwait' },
  { code: 'BH', name: 'Bahrain', short: 'Bahrain', slug: 'bahrain' },
  { code: 'IN', name: 'India', short: 'India', slug: 'india' },
] as const

export type MarketCode = (typeof markets)[number]['code']

/**
 * Headline stats (confirmed by the business). Use these everywhere instead of
 * literal numbers so claims stay consistent across pages, ads and schema.
 */
export const stats = {
  foundedYear: 2006,
  yearsExperience: 18,
  projectsDelivered: '200+',
  countriesServed: '15+',
  consultants: '100+',
  clientRetention: '98%',
} as const

/**
 * Microsoft credentials we may claim. CSP and AI Cloud Partner programme
 * membership are confirmed. The Solutions Partner designation must be verified in
 * Partner Center before it is shown; set `solutionsPartnerVerified` to true only then.
 */
export const credentials = {
  cspPartner: true,
  aiCloudPartner: true,
  solutionsPartnerVerified: false,
  solutionsPartnerLabel: 'Microsoft Solutions Partner – Business Applications',
} as const
