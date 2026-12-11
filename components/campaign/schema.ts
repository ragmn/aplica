import { company, offices, SITE_URL } from '@/data/company'
import { countriesForMarkets } from '@/lib/cms/markets'
import type { CampaignPage } from '@/lib/cms/types'

const PRODUCT_LABEL: Record<string, string> = {
  BC: 'Microsoft Dynamics 365 Business Central implementation',
  'F&O': 'Microsoft Dynamics 365 Finance and Operations implementation',
  CRM: 'Microsoft Dynamics 365 CRM (Sales and Customer Service) implementation',
  Upgrade: 'Dynamics NAV, GP and AX upgrade to Dynamics 365',
  'E-invoicing': 'E-invoicing compliance for Microsoft Dynamics 365',
  Support: 'Dynamics 365 support and managed services',
  'Copilot/AI': 'Copilot and AI for Microsoft Dynamics 365',
  'Power Platform': 'Microsoft Power Platform consulting',
}

/** schema.org Service for a campaign page; areaServed comes from the page's markets. */
export function campaignServiceSchema(page: CampaignPage) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: page.seo.title,
    description: page.seo.description,
    serviceType: (page.product && PRODUCT_LABEL[page.product]) || 'Microsoft Dynamics 365 implementation',
    url: `${SITE_URL}/lp/${page.slug}`,
    provider: {
      '@type': 'Organization',
      name: company.brand,
      url: SITE_URL,
      telephone: [offices.uae.phoneE164, offices.india.phoneE164],
    },
    areaServed: countriesForMarkets(page.markets).map((name) => ({ '@type': 'Country', name })),
    availableLanguage: 'English',
  }
}
