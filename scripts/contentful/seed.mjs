#!/usr/bin/env node
/**
 * Seeds Contentful with the shared lead form, the lead magnets and six starter
 * campaign pages (idempotent: fixed entry ids, upsert + publish).
 *
 *   node scripts/contentful/seed.mjs
 *
 * Run `node scripts/contentful/setup-model.mjs` first. Pages are seeded with
 * status "draft" and noindex ON: marketers review them in preview, then set
 * status to "live" and publish.
 *
 * Re-running overwrites the seeded entries with the copy below. Once marketers
 * edit the pages in Contentful, do NOT re-run without --only-missing:
 *
 *   node scripts/contentful/seed.mjs --only-missing   # create missing entries, leave existing ones alone
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cma, link, loadEnv, requireEnv, ROOT, spaceBase, stats, upsertEntry } from './lib.mjs'
import { LEAD_MAGNET_IDS } from './model.mjs'

loadEnv()
requireEnv('CONTENTFUL_SPACE_ID', 'CONTENTFUL_MANAGEMENT_TOKEN')
const onlyMissing = process.argv.includes('--only-missing')

/* ─── Company facts (read from data/company.ts so numbers never drift) ─────── */

function companyStats() {
  const src = readFileSync(join(ROOT, 'data/company.ts'), 'utf8')
  const get = (key) => {
    const m = src.match(new RegExp(`${key}:\\s*'?([^',\\n]+)'?`))
    if (!m) throw new Error(`data/company.ts: stats.${key} not found`)
    return m[1].trim()
  }
  return {
    years: `${get('yearsExperience')}+`,
    projects: get('projectsDelivered'),
    countries: get('countriesServed'),
    consultants: get('consultants'),
    retention: get('clientRetention'),
    founded: get('foundedYear'),
  }
}
const S = companyStats()

/* ─── Lead magnets (mirror data/content.ts leadMagnets) ─────────────────────── */

function leadMagnetsFromSite() {
  const src = readFileSync(join(ROOT, 'data/content.ts'), 'utf8')
  const block = src.slice(src.indexOf('export const leadMagnets'))
  const out = []
  for (const id of LEAD_MAGNET_IDS) {
    const at = block.indexOf(`id: '${id}'`)
    if (at === -1) continue
    const chunk = block.slice(at, at + 1500)
    const title = chunk.match(/title:\s*'([^']+)'/)?.[1]
    const description = chunk.match(/description:\s*'([^']+)'/)?.[1] ?? chunk.match(/description:\s*\n\s*'([^']+)'/)?.[1]
    if (title) out.push({ id, title, description })
  }
  return out
}

/* ─── Shared entries ──────────────────────────────────────────────────────── */

const COUNTRY_OPTIONS = [
  { label: 'UAE', value: 'United Arab Emirates' },
  { label: 'Saudi Arabia', value: 'Saudi Arabia' },
  { label: 'Qatar', value: 'Qatar' },
  { label: 'Oman', value: 'Oman' },
  { label: 'Kuwait', value: 'Kuwait' },
  { label: 'Bahrain', value: 'Bahrain' },
  { label: 'India', value: 'India' },
  { label: 'Other', value: 'Other' },
]
// Values = HubSpot internal option values (lib/leads/client.ts).
const PRODUCT_OPTIONS = [
  { label: 'Dynamics 365 Business Central', value: 'business_central' },
  { label: 'Dynamics 365 Finance & Operations', value: 'finance_operations' },
  { label: 'CRM / Customer Engagement', value: 'crm_customer_engagement' },
  { label: 'Upgrade / migration (NAV, GP, AX)', value: 'upgrade_migration' },
  { label: 'E-invoicing / compliance', value: 'e_invoicing_compliance' },
  { label: 'Support / AMC', value: 'support_amc' },
  { label: 'Not sure yet', value: 'not_sure' },
]
const ERP_OPTIONS = [
  { label: 'Tally', value: 'tally' },
  { label: 'Zoho', value: 'zoho' },
  { label: 'SAP Business One', value: 'sap_business_one' },
  { label: 'QuickBooks', value: 'quickbooks' },
  { label: 'Sage', value: 'sage' },
  { label: 'Dynamics NAV', value: 'dynamics_nav' },
  { label: 'Dynamics GP', value: 'dynamics_gp' },
  { label: 'Dynamics AX', value: 'dynamics_ax' },
  { label: 'Odoo', value: 'odoo' },
  { label: 'Oracle / NetSuite', value: 'oracle_netsuite' },
  { label: 'Excel / no ERP', value: 'excel_none' },
  { label: 'Other', value: 'other' },
]
const TIMELINE_OPTIONS = [
  { label: '0–3 months', value: '0_3_months' },
  { label: '3–6 months', value: '3_6_months' },
  { label: '6–12 months', value: '6_12_months' },
  { label: '12+ months', value: '12_plus_months' },
]

const FORM = {
  id: 'form-d365-enquiry',
  type: 'formConfig',
  fields: {
    internalName: 'D365 enquiry form',
    title: 'Talk to a Dynamics 365 consultant',
    subtitle: 'Tell us a little about your business. A consultant for your region replies within one working day.',
    fields: [
      { name: 'firstname', label: 'First name', type: 'text', required: true, width: 'half', autoComplete: 'given-name' },
      { name: 'lastname', label: 'Last name', type: 'text', required: false, width: 'half', autoComplete: 'family-name' },
      { name: 'email', label: 'Work email', type: 'email', required: true, width: 'half', autoComplete: 'email' },
      { name: 'phone', label: 'Phone (with country code)', type: 'tel', required: true, width: 'half', autoComplete: 'tel' },
      { name: 'company', label: 'Company', type: 'text', required: true, width: 'half', autoComplete: 'organization' },
      { name: 'country', label: 'Country', type: 'select', required: true, width: 'half', options: COUNTRY_OPTIONS, autoComplete: 'country-name' },
      { name: 'product_interest', label: 'Interested in', type: 'select', required: false, width: 'half', options: PRODUCT_OPTIONS },
      { name: 'current_erp', label: 'Current system', type: 'select', required: false, width: 'half', options: ERP_OPTIONS },
      { name: 'implementation_timeline', label: 'When do you plan to start?', type: 'select', required: false, width: 'full', options: TIMELINE_OPTIONS },
    ],
    submitLabel: 'Request a callback',
    // hubspotFormGuid intentionally empty: the site falls back to HUBSPOT_CAMPAIGN_FORM_GUID,
    // then HUBSPOT_CONTACT_FORM_GUID (lib/hubspot.ts resolveFormGuid).
  },
}

const STATS_BLOCK = {
  id: 'block-stats-company',
  type: 'statsBlock',
  fields: {
    internalName: 'Shared – company stats',
    title: `Microsoft Dynamics specialists since ${S.founded}`,
    items: [
      `${S.years} | Years delivering business software`,
      `${S.projects} | Dynamics implementations`,
      `${S.countries} | Countries served`,
      `${S.retention} | Client retention`,
    ],
  },
}

const PROOF_BLOCK = {
  id: 'block-proof-credentials',
  type: 'proofBlock',
  fields: {
    internalName: 'Shared – Microsoft credentials',
    title: 'A Microsoft Dynamics partner since 2010',
    intro: `Founded in ${S.founded}, Aplica has delivered ${S.projects} Dynamics implementations across ${S.countries} countries, with ${S.consultants} consultants in Dubai and Bengaluru.`,
    badges: [
      'Microsoft Cloud Solution Provider (CSP)',
      'Microsoft AI Cloud Partner Program member',
      'Dynamics partner since 2010',
      'Teams in Dubai and Bengaluru',
    ],
  },
}

const CONTACT_BLOCK = {
  id: 'block-regional-contact',
  type: 'regionalContactBlock',
  fields: {
    internalName: 'Shared – regional contact (auto office)',
    title: 'Prefer to talk now?',
    intro: 'Call or WhatsApp the team that covers your market. Office hours Monday to Friday.',
    office: 'auto',
    whatsappText: 'Hello Aplica, I would like to discuss a Dynamics 365 project.',
  },
}

/* ─── Campaign pages ──────────────────────────────────────────────────────── */

const GCC_AND_INDIA = ['GCC', 'India']

const PAGES = [
  {
    key: 'uae-einvoicing',
    page: {
      internalName: 'UAE e-invoicing 2027 – Dynamics 365 readiness',
      pageType: 'Offer / assessment',
      slug: 'uae-e-invoicing-dynamics-365',
      campaignId: 'ae_einvoicing_2027',
      market: ['UAE'],
      product: 'E-invoicing',
      audience: 'Mid-market',
    },
    seo: {
      title: 'UAE E-Invoicing for Dynamics 365 | Readiness Assessment',
      description: 'UAE e-invoicing starts 1 July 2027 for businesses under AED 50M. Get a Dynamics 365 readiness assessment and a clear plan to go live on time.',
    },
    hero: {
      eyebrow: 'UAE e-invoicing 2027',
      headline: 'Get Dynamics 365 ready for UAE e-invoicing',
      subheadline:
        'Businesses with revenue under AED 50 million must appoint an Accredited Service Provider by 31 March 2027 and go live on 1 July 2027. We assess your Business Central or Finance & Operations setup and give you a clear, costed plan.',
      bullets: [
        'Gap review of invoices, tax codes and master data against PINT-AE',
        'Accredited Service Provider (ASP) connection options for Dynamics 365',
        'Fixed-scope plan and timeline to the 1 July 2027 go-live',
        'AED 50M+ and live from 1 January 2027? We help stabilise it',
      ],
      primaryCtaLabel: 'Book a readiness assessment',
      primaryCtaAction: 'form',
      secondaryCtaLabel: 'WhatsApp our UAE team',
      secondaryCtaAction: 'whatsapp',
      trustLine: `Microsoft Dynamics partner since 2010 · ${S.projects} implementations · Dubai office`,
    },
    sections: [
      {
        type: 'painPointsBlock',
        fields: {
          eyebrow: 'What changes',
          title: 'E-invoicing changes how every invoice leaves your ERP',
          items: [
            'Structured e-invoices, not PDFs | B2B and B2G invoices are exchanged in the PINT-AE (Peppol) format through Accredited Service Providers.',
            'Fixed deadlines | Under AED 50M: appoint an ASP by 31 March 2027, go live 1 July 2027. AED 50M and above: go live 1 January 2027.',
            'Clean data on every invoice | TRNs, item classifications, units of measure and tax codes must be correct on invoices and credit notes.',
            'A tested integration | Dynamics 365 needs a reliable link to your ASP, with status tracking and a process for rejected invoices.',
          ],
        },
      },
      {
        type: 'processBlock',
        fields: {
          eyebrow: 'How it works',
          title: 'From assessment to go-live',
          steps: [
            'Readiness assessment | We review your Dynamics 365 version, invoice flows, tax setup and master data against the UAE requirements.',
            'ASP shortlist and design | We help you choose an Accredited Service Provider that supports Dynamics 365 and design the integration.',
            'Configure and test | Data clean-up, configuration and end-to-end testing with your ASP well before the deadline.',
            'Go live and support | Cut-over, hypercare and monitoring of rejected or failed invoices.',
          ],
        },
      },
      { ref: PROOF_BLOCK.id },
      {
        type: 'ctaBannerBlock',
        fields: {
          title: 'Know exactly what your Dynamics 365 system needs before 31 March 2027',
          intro: 'Book a readiness assessment with our Dubai team.',
          primaryCtaLabel: 'Book a readiness assessment',
          primaryCtaAction: 'form',
          secondaryCtaLabel: 'Call our Dubai office',
          secondaryCtaAction: 'call',
        },
      },
    ],
    faq: [
      [
        'Which businesses must adopt UAE e-invoicing?',
        'VAT-registered businesses issuing B2B and B2G invoices are in scope of the phased rollout announced by the UAE Ministry of Finance. Businesses with annual revenue of AED 50 million or more go live on 1 January 2027. Businesses below that threshold must appoint an Accredited Service Provider by 31 March 2027 and go live on 1 July 2027. Confirm your own position against the latest Ministry of Finance guidance.',
      ],
      [
        'Can Dynamics 365 Business Central handle UAE e-invoicing?',
        'Business Central and Finance & Operations can produce the structured invoice data required, but every business must exchange invoices through an Accredited Service Provider. The assessment confirms what your version and setup need: configuration, data fixes, an ASP connector or an upgrade.',
      ],
      [
        'We still run an older Dynamics NAV version. What are our options?',
        'Older on-premises NAV versions usually need more integration work. Many businesses use the deadline to move to Business Central. The assessment compares both paths, with cost and timeline for each.',
      ],
      [
        'What do we receive from the readiness assessment?',
        'A gap report covering invoice types, tax setup, master data and integration, a recommended ASP connection approach and a fixed-scope implementation plan. The assessment scope and timeline are agreed with you before we start.',
      ],
    ],
  },

  {
    key: 'bc-partner-uae',
    page: {
      internalName: 'Business Central partner UAE – high intent search',
      pageType: 'Landing page',
      slug: 'business-central-partner-uae',
      campaignId: 'ae_bc_partner',
      market: ['UAE'],
      product: 'BC',
      audience: 'SMB',
    },
    seo: {
      title: 'Dynamics 365 Business Central Partner in UAE | Aplica',
      description: 'Business Central implementation in the UAE by a Dubai-based Microsoft Dynamics team. Fixed-scope proposals, UAE VAT and e-invoicing ready.',
    },
    hero: {
      eyebrow: 'Dynamics 365 Business Central · UAE',
      headline: 'Your Business Central implementation partner in the UAE',
      subheadline: `Finance, inventory, projects and UAE VAT in one Microsoft cloud ERP, implemented by a Dubai-based team with ${S.years} years of experience.`,
      bullets: [
        'Fixed-scope proposal after a free discovery call',
        'UAE VAT and e-invoicing readiness included',
        'Migration from QuickBooks, Tally, Sage, Excel or Dynamics NAV',
        'Local support from our Dubai office',
      ],
      primaryCtaLabel: 'Get a fixed-scope proposal',
      primaryCtaAction: 'form',
      secondaryCtaLabel: 'Book a call',
      secondaryCtaAction: 'meeting',
      trustLine: `Microsoft Dynamics partner since 2010 · ${S.projects} implementations · ${S.retention} client retention`,
    },
    sections: [
      {
        type: 'painPointsBlock',
        fields: {
          eyebrow: 'Sound familiar?',
          title: 'Signs your business has outgrown its accounting software',
          items: [
            'Month-end takes too long | Finance re-keys data and reconciles spreadsheets before anyone sees the numbers.',
            'Stock you cannot trust | Inventory, purchasing and sales live in different tools, so stock levels are always out of date.',
            'VAT and e-invoicing pressure | UAE VAT returns and the coming e-invoicing mandate need clean, structured data.',
            'Growth across entities | New companies, branches or currencies mean more manual consolidation.',
          ],
        },
      },
      {
        type: 'processBlock',
        fields: {
          eyebrow: 'Our approach',
          title: 'A Business Central project with no surprises',
          steps: [
            'Discovery | A free call to understand your processes, users and integrations.',
            'Fixed-scope proposal | Clear scope, timeline and cost, including Microsoft licences.',
            'Build and migrate | Configuration, data migration and testing with your team.',
            'Go live and support | Training, hypercare and ongoing support from Dubai.',
          ],
        },
      },
      {
        type: 'caseStudyRefsBlock',
        fields: {
          title: 'UAE clients we support',
          caseStudySlugs: ['seven-tides-property-uae', 'awj-holding-digital-transformation'],
        },
      },
      { ref: STATS_BLOCK.id },
      {
        type: 'ctaBannerBlock',
        fields: {
          title: 'Get a fixed-scope Business Central proposal',
          intro: 'Start with a free discovery call with our Dubai team.',
          primaryCtaLabel: 'Request my proposal',
          primaryCtaAction: 'form',
          secondaryCtaLabel: 'WhatsApp us',
          secondaryCtaAction: 'whatsapp',
        },
      },
    ],
    faq: [
      [
        'How long does a Business Central implementation take?',
        'It depends on the number of companies, modules, integrations and how much data is migrated. After the discovery call we give you a fixed scope with a timeline, so you know the go-live date before the project starts.',
      ],
      [
        'What does Business Central cost in the UAE?',
        'The total cost has two parts: Microsoft licences per user per month and the one-off implementation. We quote both in the fixed-scope proposal, in AED or USD.',
      ],
      [
        'Is Business Central ready for UAE VAT and e-invoicing?',
        'Business Central supports UAE VAT. For e-invoicing, invoices must be exchanged through an Accredited Service Provider; we include the readiness review and connection approach in the proposal.',
      ],
    ],
  },

  {
    key: 'bc-partner-india',
    page: {
      internalName: 'Business Central partner India – high intent search',
      pageType: 'Landing page',
      slug: 'business-central-partner-india',
      campaignId: 'in_bc_partner',
      market: ['India'],
      product: 'BC',
      audience: 'SMB',
    },
    seo: {
      title: 'Dynamics 365 Business Central Partner in India | Aplica',
      description: 'Business Central implementation in India with GST, TDS/TCS, e-invoice and e-way bill. Delivered and supported by our Bengaluru team.',
    },
    hero: {
      eyebrow: 'Dynamics 365 Business Central · India',
      headline: 'Business Central implementation for growing Indian businesses',
      subheadline: 'GST, TDS/TCS, e-invoicing and e-way bills in Microsoft’s cloud ERP, implemented and supported by our Bengaluru team.',
      bullets: [
        'India localisation: GST, TDS and TCS',
        'E-invoice (IRN) and e-way bill through a GSP integration',
        'Fixed-scope proposal after a free discovery call',
        'Delivery and support from Bengaluru',
      ],
      primaryCtaLabel: 'Get a fixed-scope proposal',
      primaryCtaAction: 'form',
      secondaryCtaLabel: 'Book a call',
      secondaryCtaAction: 'meeting',
      trustLine: `Microsoft Dynamics partner since 2010 · ${S.projects} implementations · Bengaluru delivery centre`,
    },
    sections: [
      {
        type: 'painPointsBlock',
        fields: {
          eyebrow: 'Sound familiar?',
          title: 'When accounting software is no longer enough',
          items: [
            'GST compliance takes too much effort | E-invoices, e-way bills and returns are prepared across several tools.',
            'Tight IRP reporting windows | Businesses with AATO of ₹10 crore or more must report e-invoices to the IRP within 30 days.',
            'No single view of the business | Sales, purchase, inventory and finance data sit in separate systems.',
            'Growth across locations | New branches, warehouses or companies multiply manual work.',
          ],
        },
      },
      {
        type: 'processBlock',
        fields: {
          eyebrow: 'Our approach',
          title: 'A Business Central project with no surprises',
          steps: [
            'Discovery | A free call to understand your processes, users and compliance needs.',
            'Fixed-scope proposal | Clear scope, timeline and cost in INR, including Microsoft licences.',
            'Build and migrate | Configuration, GST setup, data migration and testing with your team.',
            'Go live and support | Training, hypercare and ongoing support from Bengaluru.',
          ],
        },
      },
      {
        type: 'caseStudyRefsBlock',
        fields: {
          title: 'Business Central results in India',
          caseStudySlugs: ['food-manufacturer-d365-bc-traceability', 'gne-after-sales-service-d365-bc', 'bank-integration-d365-bc'],
        },
      },
      { ref: STATS_BLOCK.id },
      {
        type: 'ctaBannerBlock',
        fields: {
          title: 'Get a fixed-scope Business Central proposal',
          intro: 'Start with a free discovery call with our Bengaluru team.',
          primaryCtaLabel: 'Request my proposal',
          primaryCtaAction: 'form',
          secondaryCtaLabel: 'WhatsApp us',
          secondaryCtaAction: 'whatsapp',
        },
      },
    ],
    faq: [
      [
        'Does Business Central support GST, TDS and TCS?',
        'Yes. Business Central includes an India localisation for GST, TDS and TCS. E-invoice (IRN) and e-way bill generation are handled through an integration with a GST Suvidha Provider (GSP), which we set up as part of the project.',
      ],
      [
        'How long does a Business Central implementation take?',
        'It depends on the number of companies, locations, integrations and how much data is migrated. After the discovery call you get a fixed scope with a timeline before the project starts.',
      ],
      [
        'Can you migrate our data from Tally?',
        'Yes. We migrate masters (customers, vendors, items, ledgers) and opening balances, and agree with you how much transaction history to bring across.',
      ],
    ],
  },

  {
    key: 'nav-gp-migration',
    page: {
      internalName: 'NAV / GP to Business Central migration – GCC + India',
      pageType: 'Resource download',
      slug: 'nav-gp-to-business-central',
      campaignId: 'gccin_navgp_migration',
      market: GCC_AND_INDIA,
      product: 'Upgrade',
      audience: 'Mid-market',
    },
    seo: {
      title: 'Dynamics NAV & GP to Business Central Migration | Aplica',
      description: 'NAV 2018 extended support ends 11 Jan 2028 and GP support ends 31 Dec 2029. Plan your move to Business Central with a migration assessment.',
    },
    hero: {
      eyebrow: 'Dynamics NAV and GP end of support',
      headline: 'Move from Dynamics NAV or GP to Business Central on your timeline',
      subheadline:
        'Dynamics NAV 2018 extended support ends on 11 January 2028. Dynamics GP support ends on 31 December 2029, with security updates until 30 April 2031. Plan the move now with a fixed-scope migration assessment.',
      bullets: [
        'Review of your data, customisations and integrations',
        'Clear choice between upgrade and re-implementation, with costs',
        'Business Central online: no more large upgrade projects',
        'GCC VAT, UAE e-invoicing and India GST covered',
      ],
      primaryCtaLabel: 'Get the migration checklist',
      primaryCtaAction: 'form',
      secondaryCtaLabel: 'Book a migration assessment',
      secondaryCtaAction: 'meeting',
      trustLine: `Dynamics partner since 2010 · ${S.projects} implementations · Dubai and Bengaluru teams`,
    },
    sections: [
      {
        type: 'painPointsBlock',
        fields: {
          eyebrow: 'Why plan now',
          title: 'The risks of staying on NAV or GP',
          items: [
            'Support is ending | After end of support there are no more security updates, tax updates or fixes from Microsoft.',
            'Compliance changes keep coming | E-invoicing and tax changes are harder and costlier to build into an unsupported system.',
            'Skills are getting scarce | Fewer consultants and developers work on older NAV and GP versions every year.',
            'Last-minute migrations cost more | Planning early lets you choose the timing, scope and budget.',
          ],
        },
      },
      {
        type: 'comparisonTableBlock',
        fields: {
          title: 'NAV / GP compared with Business Central online',
          columns: ['Area', 'Dynamics NAV / GP (on-premises)', 'Business Central online'],
          rows: [
            'Microsoft support | Ending (NAV 2018: Jan 2028; GP: Dec 2029) | Continuous',
            'Updates | Separate upgrade projects | Regular updates from Microsoft',
            'Hosting | Your servers | Microsoft cloud',
            'Access | Office network or remote desktop | Browser and mobile apps',
            'Microsoft 365 and Power BI | Custom integration | Connected',
          ],
        },
      },
      {
        type: 'processBlock',
        fields: {
          eyebrow: 'How it works',
          title: 'A migration in four steps',
          steps: [
            'Assess | We analyse your NAV or GP data, customisations, reports and integrations.',
            'Decide | Upgrade or re-implement: we compare effort, cost and risk for both.',
            'Migrate | Data migration, extension rebuilds and testing with your team.',
            'Go live | Cut-over, training and hypercare, then ongoing support.',
          ],
        },
      },
      {
        type: 'leadMagnetBlock',
        fields: {
          title: 'Free: Dynamics 365 migration readiness checklist',
          intro: 'Check your data, team, integrations and go-live criteria before you start.',
          ctaLabel: 'Get the checklist',
          leadMagnet: 'lm-migration-checklist',
        },
      },
      { ref: CONTACT_BLOCK.id },
    ],
    offer: 'lm-migration-checklist',
    faq: [
      [
        'When does support end for Dynamics NAV and GP?',
        'Extended support for Dynamics NAV 2018 ends on 11 January 2028. Dynamics GP support ends on 31 December 2029, with security updates until 30 April 2031. Older NAV versions are already out of support.',
      ],
      [
        'Should we upgrade or re-implement?',
        'It depends on how much custom code you have and how well the current processes fit your business. The assessment compares both options so you can decide on facts.',
      ],
      [
        'Can we keep our historical data?',
        'Yes. We agree what to migrate (open items, balances and a period of history) and how to keep older history accessible for reporting and audits.',
      ],
    ],
  },

  {
    key: 'tally-bc',
    page: {
      internalName: 'Tally to Business Central – India SMEs',
      pageType: 'Landing page',
      slug: 'tally-to-business-central',
      campaignId: 'in_tally_bc',
      market: ['India'],
      product: 'BC',
      audience: 'SMB',
    },
    seo: {
      title: 'Outgrown Tally? Move to Dynamics 365 Business Central',
      description: 'Move from Tally to Dynamics 365 Business Central: multi-company, inventory control and GST compliance in one system. Free assessment.',
    },
    hero: {
      eyebrow: 'Outgrown Tally?',
      headline: 'From Tally to Dynamics 365 Business Central',
      subheadline:
        'When multiple companies, warehouses and approvals outgrow Tally, Business Central gives you one connected ERP with GST compliance built in, implemented by our Bengaluru team.',
      bullets: [
        'Multiple companies, locations and warehouses in one system',
        'GST, TDS/TCS, e-invoice and e-way bill in one place',
        'Tally masters and opening balances migrated',
        'Fixed-scope proposal after a free assessment',
      ],
      primaryCtaLabel: 'Get a free Tally assessment',
      primaryCtaAction: 'form',
      secondaryCtaLabel: 'WhatsApp us',
      secondaryCtaAction: 'whatsapp',
      trustLine: `Microsoft Dynamics partner since 2010 · ${S.projects} implementations · Bengaluru delivery centre`,
    },
    sections: [
      {
        type: 'painPointsBlock',
        fields: {
          eyebrow: 'Sound familiar?',
          title: 'Signs you have outgrown Tally',
          items: [
            'Several company files | Each entity or branch has its own file, and consolidation happens in Excel.',
            'Inventory you cannot see | Stock across locations, batches and serial numbers is hard to track.',
            'Approvals by email | Purchase and payment approvals happen outside the system with no audit trail.',
            'Tighter GST rules | AATO of ₹10 crore or more means e-invoices must reach the IRP within 30 days.',
          ],
        },
      },
      {
        type: 'comparisonTableBlock',
        fields: {
          title: 'Tally compared with Business Central',
          columns: ['Area', 'Tally', 'Business Central'],
          rows: [
            'Multiple companies | Separate company files | Several companies in one system',
            'Inventory | Godowns and batches | Locations, bins, lot and serial tracking',
            'Approval workflows | Limited | Configurable approvals with audit trail',
            'Access | Desktop or hosted | Browser and mobile apps',
            'Microsoft 365 and Power BI | Export to Excel | Connected',
          ],
        },
      },
      {
        type: 'processBlock',
        fields: {
          eyebrow: 'How it works',
          title: 'Your move from Tally in four steps',
          steps: [
            'Free assessment | We review your Tally setup, companies, users and reports.',
            'Fixed-scope proposal | Scope, timeline and cost in INR, including Microsoft licences.',
            'Configure and migrate | GST setup, masters and opening balances, testing with your team.',
            'Go live and support | Training, hypercare and support from Bengaluru.',
          ],
        },
      },
      {
        type: 'caseStudyRefsBlock',
        fields: {
          title: 'Indian businesses on Business Central',
          caseStudySlugs: ['food-manufacturer-d365-bc-traceability', 'gne-after-sales-service-d365-bc'],
        },
      },
      {
        type: 'ctaBannerBlock',
        fields: {
          title: 'Find out what moving from Tally involves',
          intro: 'Book a free assessment with our Bengaluru team.',
          primaryCtaLabel: 'Book my free assessment',
          primaryCtaAction: 'form',
          secondaryCtaLabel: 'Call us',
          secondaryCtaAction: 'call',
        },
      },
    ],
    faq: [
      [
        'Can we move our Tally data to Business Central?',
        'Yes. We migrate masters (ledgers, customers, vendors, items) and opening balances, and agree with you how much transaction history to bring across.',
      ],
      [
        'Is Business Central too big for a small business?',
        'Business Central is designed for small and mid-sized businesses and is licensed per user per month. Our proposal sizes the licences and implementation to your team.',
      ],
      [
        'Will GST e-invoicing and e-way bills work in Business Central?',
        'Yes. Business Central’s India localisation covers GST, and e-invoice (IRN) and e-way bill generation run through a GST Suvidha Provider (GSP) integration that we set up.',
      ],
    ],
  },

  {
    key: 'ax-fo-upgrade',
    page: {
      internalName: 'AX 2012 to Dynamics 365 Finance & Operations – GCC + India',
      pageType: 'Offer / assessment',
      slug: 'ax-to-dynamics-365-finance-operations',
      campaignId: 'gcc_ax_fo_upgrade',
      market: GCC_AND_INDIA,
      product: 'F&O',
      audience: 'Enterprise',
    },
    seo: {
      title: 'Upgrade Dynamics AX 2012 to Dynamics 365 F&O | Aplica',
      description: 'AX 2012 R3 extended support ended in January 2023. Plan your upgrade to Dynamics 365 Finance & Operations with an upgrade roadmap workshop.',
    },
    hero: {
      eyebrow: 'Dynamics AX 2012 is out of support',
      headline: 'Upgrade Dynamics AX 2012 to Dynamics 365 Finance & Operations',
      subheadline:
        'Extended support for AX 2012 R3 ended in January 2023, so there are no new security updates, tax updates or fixes. Start with an upgrade roadmap workshop covering your code, data and integrations.',
      bullets: [
        'Customisation review: keep, replace with standard, or retire',
        'Data upgrade and migration approach',
        'Integration and reporting redesign',
        'Phased roadmap with budget estimates',
      ],
      primaryCtaLabel: 'Book an upgrade roadmap workshop',
      primaryCtaAction: 'form',
      secondaryCtaLabel: 'Book a call',
      secondaryCtaAction: 'meeting',
      trustLine: `Dynamics partner since 2010 · ${S.projects} implementations · ${S.consultants} consultants`,
    },
    sections: [
      {
        type: 'painPointsBlock',
        fields: {
          eyebrow: 'Why act now',
          title: 'Running AX 2012 after end of support',
          items: [
            'No security updates | Every month on an unsupported system adds risk for finance and operations data.',
            'Compliance gaps | New tax and e-invoicing rules in the GCC and India must be built and maintained by you.',
            'Ageing infrastructure | Servers, SQL versions and integrations get harder to keep running.',
            'Shrinking talent pool | Fewer specialists maintain AX 2012 code every year.',
          ],
        },
      },
      {
        type: 'processBlock',
        fields: {
          eyebrow: 'How it works',
          title: 'From workshop to roadmap',
          steps: [
            'Discovery workshop | Your processes, pain points and goals for the new system.',
            'Code and data analysis | Customisations, data volumes, integrations and reports reviewed.',
            'Upgrade options | Technical upgrade, re-implementation or a mix, compared on effort and risk.',
            'Roadmap | A phased plan with budget estimates and the next steps.',
          ],
        },
      },
      {
        type: 'caseStudyRefsBlock',
        fields: {
          title: 'Finance & Operations in practice',
          caseStudySlugs: ['sdpl-manufacturing-mrp-d365'],
        },
      },
      { ref: PROOF_BLOCK.id },
      {
        type: 'ctaBannerBlock',
        fields: {
          title: 'Get a clear AX upgrade roadmap',
          intro: 'Book a workshop with our Finance & Operations team.',
          primaryCtaLabel: 'Book the workshop',
          primaryCtaAction: 'form',
          secondaryCtaLabel: 'WhatsApp us',
          secondaryCtaAction: 'whatsapp',
        },
      },
    ],
    faq: [
      [
        'Is AX 2012 still supported by Microsoft?',
        'No. Extended support for Dynamics AX 2012 R3 ended in January 2023, so Microsoft no longer releases security updates, tax updates or fixes for it.',
      ],
      [
        'Can AX 2012 be upgraded directly to Dynamics 365 Finance & Operations?',
        'Microsoft provides an upgrade path for AX 2012 code and data to Finance & Operations. Whether to upgrade or re-implement depends on your customisations and data; the roadmap workshop compares both.',
      ],
      [
        'What does the roadmap workshop deliver?',
        'A summary of your current AX landscape, the recommended upgrade approach, a phased plan and budget estimates. The scope is agreed with you before we start.',
      ],
    ],
  },
]

/* ─── Validation (catches what Contentful would reject at publish) ─────────── */

function check(cond, msg) {
  if (!cond) throw new Error(`Seed data invalid: ${msg}`)
}

function validatePage(p) {
  check(/^[a-z0-9-]+$/.test(p.page.slug), `${p.key}: slug`)
  check(/^[a-z0-9_]+$/.test(p.page.campaignId) && p.page.campaignId.length <= 40, `${p.key}: campaignId`)
  check(p.seo.title.length <= 60, `${p.key}: SEO title is ${p.seo.title.length} chars (max 60)`)
  check(p.seo.description.length <= 160, `${p.key}: SEO description is ${p.seo.description.length} chars (max 160)`)
  check(p.sections.length >= 3 && p.sections.length <= 5, `${p.key}: 3–5 blocks expected`)
  check(p.hero.headline.length <= 256, `${p.key}: headline length`)
  for (const s of p.sections) {
    for (const [k, v] of Object.entries(s.fields ?? {})) {
      if (Array.isArray(v)) for (const item of v) check(typeof item !== 'string' || item.length <= 256, `${p.key}.${k}: item over 256 chars: ${item}`)
      else if (typeof v === 'string' && k !== 'intro') check(v.length <= 256, `${p.key}.${k}: over 256 chars`)
    }
  }
  for (const b of p.hero.bullets) check(b.length <= 256, `${p.key}: bullet length`)
  for (const [q] of p.faq) check(q.length <= 256, `${p.key}: FAQ question length`)
}

/* ─── Run ─────────────────────────────────────────────────────────────────── */

const results = []

async function put(id, type, fields) {
  if (onlyMissing) {
    const existing = await cma('GET', `${spaceBase()}/entries/${encodeURIComponent(id)}`, { allow404: true })
    if (existing) {
      results.push([id, type, 'kept (exists)'])
      return
    }
  }
  const { action } = await upsertEntry(id, type, fields)
  results.push([id, type, action])
}

async function main() {
  const t0 = Date.now()
  PAGES.forEach(validatePage)

  console.log(`Seeding Contentful${onlyMissing ? ' (only missing entries)' : ''}…`)

  // Shared entries
  await put(FORM.id, FORM.type, FORM.fields)
  for (const lm of leadMagnetsFromSite()) {
    await put(`lm-${lm.id}`, 'leadMagnet', { assetId: lm.id, title: lm.title, description: lm.description })
  }
  for (const b of [STATS_BLOCK, PROOF_BLOCK, CONTACT_BLOCK]) await put(b.id, b.type, b.fields)

  // Pages (children first so every link resolves on publish)
  for (const p of PAGES) {
    const seoId = `seo-${p.key}`
    const heroId = `hero-${p.key}`
    await put(seoId, 'seoMeta', { ...p.seo, noindex: true })
    await put(heroId, 'heroBlock', { internalName: `${p.page.internalName} – hero`, showForm: true, ...p.hero })

    const sectionIds = []
    let n = 0
    for (const s of p.sections) {
      if (s.ref) {
        sectionIds.push(s.ref)
        continue
      }
      n++
      const id = `${p.key}-${s.type.replace(/Block$/, '').replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}-${n}`
      const fields = { internalName: `${p.page.internalName} – ${s.type.replace(/Block$/, '')}`, ...s.fields }
      if (typeof fields.leadMagnet === 'string') fields.leadMagnet = link(fields.leadMagnet)
      await put(id, s.type, fields)
      sectionIds.push(id)
    }

    const faqIds = []
    for (let i = 0; i < p.faq.length; i++) {
      const id = `faq-${p.key}-${i + 1}`
      await put(id, 'faqItem', { question: p.faq[i][0], answer: p.faq[i][1] })
      faqIds.push(id)
    }

    await put(`lp-${p.key}`, 'campaignPage', {
      ...p.page,
      status: 'draft',
      hero: link(heroId),
      sections: sectionIds.map(link),
      form: link(FORM.id),
      offer: p.offer ? link(p.offer) : undefined,
      faq: faqIds.map(link),
      seo: link(seoId),
      stickyCta: true,
      variantKey: 'A',
    })
  }

  const counts = results.reduce((acc, [, , a]) => ((acc[a] = (acc[a] ?? 0) + 1), acc), {})
  for (const [id, type, action] of results) console.log(`  ${action.padEnd(14)} ${type.padEnd(22)} ${id}`)
  console.log('')
  console.log(`Entries: ${results.length} (${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(', ')})`)
  console.log(`Campaign pages (status draft, noindex): ${PAGES.map((p) => `/lp/${p.page.slug}`).join(', ')}`)
  console.log(`CMA requests: ${stats.requests} (retries: ${stats.retries}) in ${((Date.now() - t0) / 1000).toFixed(1)}s`)
}

main().catch((err) => {
  console.error(`\nFAILED: ${err.message}`)
  process.exit(1)
})
