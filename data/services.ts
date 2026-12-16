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
  | 'Wallet'
  | 'Headset'
  | 'Workflow'
  | 'Sparkles'
  | 'Cloud'
  | 'ShieldCheck'
  | 'KeyRound'
  | 'Layers'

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

/**
 * Capabilities beyond the six core services (owner meeting 2026-12-16: GCC
 * payroll, contact centre CRM, Power Platform, Azure and AI are under-sold).
 * Shown on /solutions inside their pillar. `aliases` keep legacy anchors
 * (#power-bi, #power-bi-analytics, #power-apps, #web-development) alive.
 * Positioned as services we deliver, never as named products.
 */
export const relatedServices: RelatedService[] = [
  {
    id: 'payroll',
    icon: 'Wallet',
    name: 'GCC payroll & HR',
    summary:
      'Localised payroll on Dynamics 365 for the UAE, KSA and the wider GCC: WPS files, GOSI, end-of-service gratuity, leave and employee self-service.',
  },
  {
    id: 'contact-centre',
    icon: 'Headset',
    name: 'Contact centre & customer service',
    summary:
      'Dynamics 365 Customer Service and Contact Center: omnichannel cases, SLAs, queues and agent workspaces tied to your ERP.',
  },
  {
    id: 'power-platform',
    aliases: ['power-apps'],
    icon: 'Workflow',
    name: 'Power Platform & automation',
    summary:
      'Power Apps, Power Automate and portals that close process gaps fast: approvals, vendor and customer portals, mobile apps.',
  },
  {
    id: 'data-analytics',
    aliases: ['power-bi', 'power-bi-analytics'],
    icon: 'PieChart',
    name: 'Power BI & data',
    summary: 'Finance, operations and sales dashboards on live Dynamics 365 data, with Fabric where you need a data platform.',
  },
  {
    id: 'copilot-ai',
    icon: 'Sparkles',
    name: 'Copilot & AI',
    summary:
      'Copilot in Business Central, F&O and CRM, plus custom agents grounded in your ERP data, with governance built in.',
  },
  {
    id: 'azure',
    aliases: ['web-development'],
    icon: 'Cloud',
    name: 'Azure infrastructure & integration',
    summary:
      'Landing zones, hybrid networking, backup and DR, and Logic Apps / API integrations that connect Dynamics 365 to everything else.',
  },
  {
    id: 'security',
    icon: 'ShieldCheck',
    name: 'Identity & security',
    summary: 'Entra ID, Conditional Access and Defender set up so your ERP and Microsoft 365 tenant stay secure.',
  },
  {
    id: 'licensing',
    icon: 'KeyRound',
    name: 'Licensing & CSP',
    summary:
      'As a Microsoft Cloud Solution Provider we right-size Dynamics 365, Power Platform and Microsoft 365 licences and handle renewals.',
  },
]

/**
 * Service pillars: how /solutions, the homepage and the Services menu group
 * everything. `serviceIds` reference coreServices or relatedServices ids.
 */
export interface ServicePillar {
  id: string
  icon: ServiceIcon
  name: string
  tagline: string
  serviceIds: string[]
}

export const servicePillars: ServicePillar[] = [
  {
    id: 'erp',
    icon: 'Layers',
    name: 'Dynamics 365 ERP',
    tagline: 'Implementation, re-implementation and upgrades of Business Central and Finance & Operations.',
    serviceIds: ['business-central', 'finance-operations', 'integration-migration'],
  },
  {
    id: 'customer',
    icon: 'Users',
    name: 'CRM & customer engagement',
    tagline: 'Sales, service, field service and contact centre on Dynamics 365, connected to your ERP.',
    serviceIds: ['crm-automation', 'contact-centre'],
  },
  {
    id: 'compliance',
    icon: 'Receipt',
    name: 'GCC compliance & payroll',
    tagline: 'E-invoicing, tax and localised payroll that keep finance and HR audit-ready as mandates change.',
    serviceIds: ['e-invoicing', 'payroll'],
  },
  {
    id: 'cloud-ai',
    icon: 'Sparkles',
    name: 'Microsoft cloud, data & AI',
    tagline: 'Power Platform, Power BI, Copilot and Azure around your Dynamics 365 core.',
    serviceIds: ['power-platform', 'data-analytics', 'copilot-ai', 'azure', 'security'],
  },
  {
    id: 'managed',
    icon: 'Headphones',
    name: 'Managed services & licensing',
    tagline: 'AMC, enhancements and Microsoft licensing from one accountable partner after go-live.',
    serviceIds: ['support', 'licensing'],
  },
]

/** Look up any service (core or related) by id for pillar rendering. */
export function findService(id: string): CoreService | RelatedService | undefined {
  return coreServices.find((s) => s.id === id) ?? relatedServices.find((s) => s.id === id)
}

/** Short display name for menus and chips. */
export function shortServiceName(id: string): string {
  const s = findService(id)
  return s ? s.name.replace('Dynamics 365 ', '') : id
}

/**
 * Why Aplica (owner meeting 2026-12-16). No competitor percentages: we state
 * what we do, not what others fail to do.
 */
export const differentiators = [
  {
    title: 'Our own experts, never subcontracted',
    body: 'Every consultant, developer and support engineer on your project is an Aplica employee. No hand-offs to third-party vendors, so the people who scope it are the people who deliver it.',
  },
  {
    title: 'One partner, end to end',
    body: 'Licensing, implementation, integrations, payroll, e-invoicing, Power Platform, Azure and AMC. One contract and one accountable team instead of four vendors pointing at each other.',
  },
  {
    title: 'Demand-fit consulting',
    body: 'We do the due diligence first: your processes, users, entities and deadlines. Then we match the right product and the right specialists, rather than selling the biggest licence.',
  },
] as const

/** How we deliver (rendered at /solutions#implementation). */
export const deliveryPrinciples = [
  'A scoping workshop first, then a fixed-scope, fixed-price proposal',
  'GCC and India localisation and industry templates from day one',
  'One team from Dubai and Bengaluru, from design to hypercare and AMC',
] as const
