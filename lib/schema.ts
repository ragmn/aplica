import {
  SITE_URL,
  company,
  offices,
  markets,
  credentials,
  mapsLink,
  type Office,
  type OfficeId,
} from '@/data/company'

/**
 * JSON-LD builders. All identity, NAP and market data comes from
 * data/company.ts — never hardcode phones, addresses or countries here.
 */

const ORG_ID = `${SITE_URL}/#organization`
const LOGO_URL = `${SITE_URL}${company.logoPath}`

const officeId = (id: OfficeId) => `${SITE_URL}/#office-${id}`

/** Absolute URL for a path or URL. */
function absolute(pathOrUrl: string) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  return `${SITE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`
}

const marketName = (code: string) => markets.find((m) => m.code === code)?.name ?? code

function countries(codes: readonly string[]) {
  return codes.map((code) => ({ '@type': 'Country', name: marketName(code) }))
}

function postalAddress(o: Office) {
  return {
    '@type': 'PostalAddress',
    streetAddress: o.street,
    addressLocality: o.locality,
    ...(o.region && { addressRegion: o.region }),
    ...(o.postalCode && { postalCode: o.postalCode }),
    addressCountry: o.countryCode,
  }
}

/** Parse "Mon–Fri 9:30–18:00 GST" into an OpeningHoursSpecification. */
function openingHours(o: Office) {
  const times = o.hours.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/)
  if (!times) return undefined
  const pad = (h: string) => h.padStart(2, '0')
  return [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: `${pad(times[1])}:${times[2]}`,
      closes: `${pad(times[3])}:${times[4]}`,
    },
  ]
}

const allOffices = Object.values(offices)

// ─── Organization ────────────────────────────────────────────────────────────
export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: company.brand,
    alternateName: [company.shortName, 'Aplicatech'],
    url: SITE_URL,
    logo: LOGO_URL,
    description: `${company.tagline}. Microsoft Dynamics 365 Business Central, Finance & Operations and CRM implementation, upgrades and support for the UAE, Saudi Arabia, Qatar, Oman, Kuwait, Bahrain and India, from offices in Dubai and Bengaluru.`,
    email: company.primaryEmail,
    sameAs: [company.social.linkedin, company.social.facebook],
    areaServed: countries(markets.map((m) => m.code)),
    knowsAbout: [
      'Microsoft Dynamics 365 Business Central',
      'Microsoft Dynamics 365 Finance and Operations',
      'Microsoft Dynamics 365 Customer Engagement',
      'ERP implementation',
      'ZATCA e-invoicing',
      'UAE e-invoicing',
      'GST e-invoicing',
    ],
    contactPoint: allOffices.map((o) => ({
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: o.phoneE164,
      email: o.email,
      areaServed: o.serves,
      availableLanguage: ['English'],
    })),
    address: allOffices.map(postalAddress),
    subOrganization: allOffices.map((o) => ({
      '@type': 'Organization',
      '@id': officeId(o.id),
      name: o.legalName,
      legalName: o.legalName,
      address: postalAddress(o),
    })),
  }
}

// ─── LocalBusiness (one per office) ─────────────────────────────────────────
export function localBusinessSchema(id: OfficeId) {
  const o = offices[id]
  const hours = openingHours(o)
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': officeId(o.id),
    name: `${company.brand} – ${o.locality}`,
    legalName: o.legalName,
    url: `${SITE_URL}/contact`,
    image: LOGO_URL,
    logo: LOGO_URL,
    telephone: o.phoneE164,
    email: o.email,
    address: postalAddress(o),
    geo: { '@type': 'GeoCoordinates', latitude: o.geo.lat, longitude: o.geo.lng },
    hasMap: mapsLink(o),
    ...(hours && { openingHoursSpecification: hours }),
    areaServed: countries(o.serves),
    parentOrganization: { '@id': ORG_ID },
  }
}

// ─── FAQPage ─────────────────────────────────────────────────────────────────
// Note: Google limits FAQ rich results to government/health sites; we keep the
// markup for AI/answer engines and on-page content.
export function faqSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    })),
  }
}

// ─── Service ─────────────────────────────────────────────────────────────────
export function serviceSchema(service: {
  name: string
  description: string
  serviceType: string
  url?: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.description,
    serviceType: service.serviceType,
    ...(service.url && { url: absolute(service.url) }),
    provider: { '@id': ORG_ID, '@type': 'Organization', name: company.brand, url: SITE_URL },
    areaServed: countries(markets.map((m) => m.code)),
    availableLanguage: 'English',
  }
}

// ─── Article ─────────────────────────────────────────────────────────────────
export function articleSchema(article: {
  title: string
  description: string
  /** Absolute URL or site path */
  url: string
  /** Named author. Empty or the company name → published as the Organization. */
  author?: string
  publishedAt: string
  updatedAt?: string
  /** Absolute URL or site path */
  image?: string
}) {
  const companyNames = [company.brand, company.shortName, 'Aplica Technology', 'Aplicatech']
  const isOrgAuthor =
    !article.author || companyNames.some((n) => n.toLowerCase() === article.author!.trim().toLowerCase())
  const url = absolute(article.url)

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    inLanguage: 'en',
    author: isOrgAuthor
      ? { '@type': 'Organization', '@id': ORG_ID, name: company.brand, url: SITE_URL }
      : { '@type': 'Person', name: article.author },
    publisher: {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: company.brand,
      logo: { '@type': 'ImageObject', url: LOGO_URL },
    },
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    ...(article.image && { image: absolute(article.image) }),
  }
}

// ─── BreadcrumbList ──────────────────────────────────────────────────────────
export function breadcrumbSchema(items: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, href }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: absolute(href),
    })),
  }
}

// ─── FAQ content ─────────────────────────────────────────────────────────────
const gccMarkets = markets.filter((m) => m.code !== 'IN').map((m) => m.name)
const gccList = `${gccMarkets.slice(0, -1).join(', ')} and ${gccMarkets[gccMarkets.length - 1]}`

const credentialsAnswer = [
  credentials.solutionsPartnerVerified
    ? `Aplica is a ${credentials.solutionsPartnerLabel} and a Microsoft Cloud Solution Provider (CSP).`
    : 'Aplica is a Microsoft Cloud Solution Provider (CSP).',
  'Our consultants hold individual Microsoft certifications across Dynamics 365 Finance, Supply Chain Management, Business Central, Sales and Customer Service, and we can share certification details during the proposal stage.',
].join(' ')

/**
 * Site FAQs. Shown (with FAQPage JSON-LD) on /contact#faq and a subset on
 * /solutions. The homepage no longer renders FAQs or FAQPage schema. Only emit
 * faqSchema() where the same questions are visible on the page.
 * Keep the export name. Answers avoid unverifiable absolutes and fixed prices.
 */
export const homepageFaqs = [
  {
    question: 'Which countries do you serve?',
    answer: `We serve the ${gccList} from our GCC headquarters in Dubai, and clients across India from our delivery centre in Bengaluru. Our teams work in GCC and Indian business hours, and projects are delivered in English.`,
  },
  {
    question: 'How much does a Dynamics 365 implementation cost?',
    answer:
      'It depends on scope. The main cost drivers are the number of users and legal entities, the modules you need (Business Central or Finance & Operations, plus CRM), local compliance (VAT, Corporate Tax, ZATCA, UAE or India GST e-invoicing), integrations, data migration and training. Microsoft lists Business Central at USD 80 per user per month for Essentials and USD 110 for Premium (from 1 November 2025). After a short scoping workshop we provide a fixed-price proposal, quoted in USD, AED, SAR or INR.',
  },
  {
    question: 'How long does a Microsoft Dynamics 365 implementation take?',
    answer:
      'A focused Business Central implementation for a growing business usually takes a few months, while multi-entity Finance & Operations programmes with complex integrations take longer. We agree a timeline in the Statement of Work after the scoping workshop, before any engagement begins.',
  },
  {
    question: 'Can Dynamics 365 handle ZATCA and UAE e-invoicing?',
    answer:
      'Yes. In Saudi Arabia we configure Dynamics 365 for ZATCA Phase 2 (FATOORA) integration, including device onboarding, cryptographic stamps and QR codes. In the UAE, e-invoicing runs over Peppol (PINT-AE) through an Accredited Service Provider (ASP): businesses with revenue of AED 50 million or more go live on 1 January 2027, and others must appoint an ASP by 31 March 2027 and go live on 1 July 2027. We also support Oman Fawtara and India GST e-invoicing and e-way bills.',
  },
  {
    question: 'We run Dynamics NAV, GP or AX 2012. When should we upgrade?',
    answer:
      'Soon. Extended support for Dynamics NAV 2018 ends on 11 January 2028. Dynamics GP support ends on 31 December 2029, with security updates until 30 April 2031. Dynamics AX 2012 R3 has been out of support since January 2023. We upgrade NAV and GP to Business Central and AX to Dynamics 365 Finance & Operations, with a readiness assessment first.',
  },
  {
    question: 'Is Microsoft Dynamics 365 suitable for small and mid-sized businesses?',
    answer:
      'Yes. Dynamics 365 Business Central is built for growing businesses, with per-user licensing and a faster deployment path. It is a common next step for companies that have outgrown Tally, QuickBooks or entry-level accounting software, and a phased plan with a fixed-scope proposal keeps scope and cost under control.',
  },
  {
    question: 'Do you support multi-country and multi-entity rollouts?',
    answer:
      'Yes. We implement multi-entity, multi-currency Dynamics 365 (AED, SAR, INR, USD and more) with localisation for UAE VAT and Corporate Tax, KSA VAT and Zakat, India GST and TDS/TCS, WPS payroll files and end-of-service gratuity, and IFRS or Ind AS reporting.',
  },
  {
    question: 'Can you migrate our data from an existing ERP system?',
    answer:
      'Yes. We have migrated clients from Dynamics AX, NAV and GP, Sage, SAP and custom-built systems. Our migration method uses validation gates and reconciliation against your legacy balances, so you sign off the data before go-live.',
  },
  {
    question: 'Do you provide ongoing support after go-live?',
    answer:
      'Yes. We offer Annual Maintenance Contracts (AMC) with SLA-backed response times set out in the contract, user training, minor enhancements and regular roadmap reviews. Many clients have worked with us for years after go-live.',
  },
  {
    question: 'What Microsoft partner credentials does Aplica hold?',
    answer: credentialsAnswer,
  },
]
