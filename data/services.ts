/**
 * Service catalogue for /solutions, the homepage services grid, the header menu
 * and the footer (marketing/content-strategy.md §2).
 *
 * `id` is the anchor on /solutions. `aliases` are legacy anchors that redirects
 * (lib/redirects.json), ads and old links still point at — they are rendered as
 * extra anchors inside the block, so never remove one.
 */

export type ServiceIcon =
  | 'Building2'
  | 'Factory'
  | 'Users'
  | 'RefreshCw'
  | 'Receipt'
  | 'Headphones'
  | 'PieChart'
  | 'Smartphone'
  | 'Globe'

export interface CoreService {
  id: string
  aliases?: string[]
  icon: ServiceIcon
  /** Card / menu name */
  name: string
  /** One line for the homepage card */
  oneLiner: string
  /** Who it is for, shown on /solutions */
  forWho: string
  /** Max 3 bullets (content rule) */
  bullets: [string, string, string] | [string, string]
  /** Case study slugs that prove this service (first one is featured) */
  caseStudySlugs: string[]
  /** Value sent with the CTA so the form can be prefilled later */
  productInterest:
    | 'business_central'
    | 'finance_operations'
    | 'crm_customer_engagement'
    | 'upgrade_migration'
    | 'e_invoicing_compliance'
    | 'support_amc'
}

export interface RelatedService {
  id: string
  aliases?: string[]
  icon: ServiceIcon
  name: string
  summary: string
}

export const coreServices: CoreService[] = [
  {
    id: 'business-central',
    aliases: ['smb'],
    icon: 'Building2',
    name: 'Dynamics 365 Business Central',
    oneLiner: 'Cloud ERP for growing businesses that have outgrown Tally, QuickBooks, Sage or Zoho.',
    forWho: 'Growing trading, distribution, manufacturing and services companies moving to their first real ERP.',
    bullets: [
      'Finance, inventory, sales, purchasing and light manufacturing in one system',
      'UAE and KSA VAT, India GST and multi-company, multi-currency set-up',
      'A phased plan and a fixed-scope proposal after a scoping workshop',
    ],
    caseStudySlugs: ['food-manufacturer-d365-bc-traceability', 'gne-after-sales-service-d365-bc', 'bank-integration-d365-bc'],
    productInterest: 'business_central',
  },
  {
    id: 'finance-operations',
    aliases: ['supply-chain'],
    icon: 'Factory',
    name: 'Dynamics 365 Finance & Operations',
    oneLiner: 'Enterprise ERP for multi-entity, multi-country groups.',
    forWho: 'Groups with several legal entities or countries, complex supply chains, manufacturing or property portfolios.',
    bullets: [
      'Group consolidation, intercompany and IFRS / Ind AS reporting',
      'Supply chain, warehouse, MRP and production planning',
      'Rental, lease and property processes (E-Property 365, E-Construct 365)',
    ],
    caseStudySlugs: ['sdpl-manufacturing-mrp-d365', 'seven-tides-property-uae'],
    productInterest: 'finance_operations',
  },
  {
    id: 'crm-automation',
    icon: 'Users',
    name: 'Dynamics 365 CRM',
    oneLiner: 'Sales, customer service and field service, connected to your ERP.',
    forWho: 'Sales and service teams that need one view of the customer, from lead to invoice.',
    bullets: [
      'Dynamics 365 Sales, Customer Service and Field Service',
      'Works inside Outlook and Teams',
      'Power BI reporting across sales and finance',
    ],
    caseStudySlugs: ['gne-after-sales-service-d365-bc'],
    productInterest: 'crm_customer_engagement',
  },
  {
    id: 'integration-migration',
    icon: 'RefreshCw',
    name: 'Upgrades & migrations',
    oneLiner: 'Move from Dynamics NAV, GP or AX 2012 (or Tally and others) to Business Central or F&O.',
    forWho: 'Companies on older Dynamics versions or entry-level systems, and anyone with integrations to rebuild.',
    bullets: [
      'NAV 2018 extended support ends 11 Jan 2028; GP support ends 31 Dec 2029',
      'AX 2012 R3 has been out of support since January 2023',
      'Validated, reconciled data migration and bank, e-commerce and payroll integrations',
    ],
    caseStudySlugs: ['bank-integration-d365-bc'],
    productInterest: 'upgrade_migration',
  },
  {
    id: 'e-invoicing',
    icon: 'Receipt',
    name: 'E-invoicing & localisation',
    oneLiner: 'UAE e-invoicing, ZATCA, Oman Fawtara and India GST configured inside Dynamics 365.',
    forWho: 'Finance teams facing an e-invoicing or tax deadline on Dynamics 365, NAV or another ERP.',
    bullets: [
      'UAE e-invoicing (Peppol PINT-AE via an ASP) and Corporate Tax',
      'KSA ZATCA Phase 2 (FATOORA) and Oman Fawtara',
      'India GST e-invoicing, e-way bills and TDS/TCS',
    ],
    caseStudySlugs: [],
    productInterest: 'e_invoicing_compliance',
  },
  {
    id: 'support',
    icon: 'Headphones',
    name: 'Support & AMC',
    oneLiner: 'Annual maintenance contracts after go-live, from a team that knows your system.',
    forWho: 'Dynamics 365, NAV and AX users who need dependable support, including systems another partner implemented.',
    bullets: [
      'Response times agreed in your contract',
      'Release-wave updates, testing and user training',
      'Enhancements and regular roadmap reviews',
    ],
    caseStudySlugs: ['seven-tides-property-uae', 'awj-holding-digital-transformation'],
    productInterest: 'support_amc',
  },
]

/** Capabilities that support the core services. Compact list on /solutions only. */
export const relatedServices: RelatedService[] = [
  {
    id: 'power-bi',
    aliases: ['power-bi-analytics'],
    icon: 'PieChart',
    name: 'Power BI & analytics',
    summary: 'Finance, operations and sales dashboards built on your Dynamics 365 data.',
  },
  {
    id: 'power-apps',
    icon: 'Smartphone',
    name: 'Power Apps & portals',
    summary: 'Low-code apps and customer or vendor portals connected to Dynamics 365.',
  },
  {
    id: 'web-development',
    icon: 'Globe',
    name: 'Custom integrations & apps',
    summary: 'Web, mobile and API work on Azure that connects other systems to Dynamics 365.',
  },
]

/** How we deliver (rendered at /solutions#implementation). */
export const deliveryPrinciples = [
  'A scoping workshop first, then a fixed-scope, fixed-price proposal',
  'GCC and India localisation and industry templates from day one',
  'One team from Dubai and Bengaluru, from design to hypercare and AMC',
] as const
