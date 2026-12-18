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
  /** Reach-us addresses as listed on aplicatech.com/contact */
  careersEmail: 'careers@aplicatech.com',
  infoEmail: 'info@aplicatech.com',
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
  /** Optional second line (e.g. office landline) */
  altPhoneE164?: string
  altPhoneDisplay?: string
  /** WhatsApp number in wa.me format (digits only) */
  whatsapp: string
  whatsappDisplay: string
  email: string
  hours: string
  /** Markets this office serves (ISO 3166-1 alpha-2) */
  serves: string[]
  /** Google Maps embed (iframe src), taken from aplicatech.com/contact */
  mapEmbedUrl: string
  /** Pin coordinates of that embed, for schema and the "open in Maps" link */
  geo: { lat: number; lng: number }
}

/** "Open in Google Maps" link for an office pin. */
export function mapsLink(o: Office) {
  return `https://www.google.com/maps/search/?api=1&query=${o.geo.lat},${o.geo.lng}`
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
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7227.939021875734!2d55.1411547!3d25.0690225!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5f6d2a7cc0f189%3A0x4d415479b0b5b745!2sAplica+Tech+Global+DMCC!5e0!3m2!1sen!2sin!4v1551180962399',
    geo: { lat: 25.0690225, lng: 55.1411547 },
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
    phoneE164: '+917349579596',
    phoneDisplay: '+91 73495 79596',
    altPhoneE164: '+918023361469',
    altPhoneDisplay: '+91 80 2336 1469',
    whatsapp: '917349579596',
    whatsappDisplay: '+91 73495 79596',
    email: 'sales@aplicatech.com',
    hours: 'Mon–Fri 9:30–18:00 IST',
    serves: ['IN'],
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7775.451464660664!2d77.57698!3d12.989386!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0xe4b1d7949a49a31!2sAplica+Technologies!5e0!3m2!1sen!2sus!4v1550116621145',
    geo: { lat: 12.989386, lng: 77.57698 },
  },
}

/** Primary office for global CTAs (header/hero/footer phone). */
export const primaryOffice = offices.uae

/**
 * WhatsApp routing by visitor location (owner request, 2026-12-18): visitors in
 * the Middle East chat with Dubai; everyone else chats with Bengaluru.
 * Used only by generic WhatsApp buttons. Links labelled with a specific office
 * (office cards, regional campaign pages) always keep that office's number.
 */
export const MIDDLE_EAST_COUNTRIES = [
  // GCC
  'AE', 'SA', 'QA', 'OM', 'KW', 'BH',
  // Wider Middle East
  'IQ', 'JO', 'LB', 'SY', 'YE', 'PS', 'IL', 'IR', 'EG',
] as const

/** IANA time zones of those countries: the instant fallback before the IP lookup answers. */
export const MIDDLE_EAST_TIMEZONES = [
  'Asia/Dubai', 'Asia/Riyadh', 'Asia/Qatar', 'Asia/Muscat', 'Asia/Kuwait', 'Asia/Bahrain',
  'Asia/Baghdad', 'Asia/Amman', 'Asia/Beirut', 'Asia/Damascus', 'Asia/Aden', 'Asia/Gaza',
  'Asia/Hebron', 'Asia/Jerusalem', 'Asia/Tel_Aviv', 'Asia/Tehran', 'Africa/Cairo',
] as const

export function officeForCountry(countryCode: string | null | undefined): Office {
  return countryCode && (MIDDLE_EAST_COUNTRIES as readonly string[]).includes(countryCode.toUpperCase())
    ? offices.uae
    : offices.india
}

export function officeForTimeZone(timeZone: string | null | undefined): Office {
  return timeZone && (MIDDLE_EAST_TIMEZONES as readonly string[]).includes(timeZone) ? offices.uae : offices.india
}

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

/**
 * Technology partners (from the live site's partners page; OWNER-CONFIRM logo
 * permissions). Logos in public/images/partners are the partners' official
 * marks, with dark wordmarks recoloured white for the dark site background.
 */
export const technologyPartners = [
  {
    name: 'Microsoft',
    logo: '/images/partners/microsoft.svg',
    role: 'Cloud Solution Provider (CSP) and AI Cloud Partner',
    url: 'https://www.microsoft.com',
  },
  {
    name: 'Redington',
    logo: '/images/partners/redington.svg',
    role: 'Microsoft distribution partner',
    url: 'https://redingtongroup.com',
  },
  {
    name: 'Dynamics Mobile',
    logo: '/images/partners/dynamics-mobile.svg',
    role: 'Mobile sales and delivery apps for Dynamics 365',
    url: 'https://www.dynamicsmobile.com',
  },
  {
    name: 'ClearTax',
    logo: '/images/partners/cleartax.svg',
    role: 'E-invoicing and tax compliance',
    url: 'https://cleartax.in',
  },
] as const
