import { CaseStudy } from '@/types'

/**
 * Case studies.
 *
 * Sourcing rules (Google Ads misrepresentation policy + E-E-A-T):
 * - India entries are drawn from the internal source documents (docs/*.docx).
 * - GCC entries (Seven Tides, AWJ) have no source document yet; their copy is
 *   limited to what the clients' own published testimonials say.
 * - Numeric metrics appear ONLY where a source document states them.
 * - No invented person names or quotes. Quotes come verbatim from real,
 *   published testimonials (data/testimonials.ts).
 *
 * OWNER-CONFIRM before launch: written client consent to be named/quoted for
 * every entry, and product/module details for the GCC entries.
 */
export const caseStudies: CaseStudy[] = [
  {
    // Source: docs/MRP_SDPL.docx
    slug: 'sdpl-manufacturing-mrp-d365',
    title: 'Smart Outsourcing and MRP on Dynamics 365 Finance & Operations for an Automotive Parts Manufacturer',
    client: 'SJS Decoplast Pvt. Ltd.',
    country: 'India',
    industry: 'Manufacturing',
    image: '/images/case-studies/meridian-build.jpg', // OWNER-CONFIRM: replace with a manufacturing image (file name is a leftover)
    metaDescription:
      'How SJS Decoplast added Master Planning, finite capacity and automated subcontracting to Dynamics 365 Finance & Operations. Read the case study.',
    challenge:
      'SJS Decoplast (SDPL), a decorative-parts manufacturer for the automotive and consumer appliance industries, had run Dynamics 365 for over a decade with Production Control, Inventory Management and Product Information Management in place, but without Master Planning. Without detailed routings, capacity planning and integrated forecasting, the business faced delayed deliveries, inefficient scheduling and difficult cost audits.',
    solution:
      'We implemented Material Requirements Planning in Dynamics 365 Finance and Operations: production calendars, resource groups and detailed routings; coverage groups for requirement-based, period-based and min/max replenishment; a one-month firm demand forecast adjusted by actual sales orders; and enhanced costing sheets covering material, labour, machine and overhead. A Smart Outsourcing extension converts production orders delayed by capacity constraints into planned purchase orders for approved subcontractors, with vendor prioritisation, automatic raw-material shipment orders, configurable delay buffers and batch processing.',
    results:
      'SDPL now plans against real capacity, with automated order firming and far less manual intervention when demand peaks. The design keeps standard Dynamics 365 functionality intact and builds extensions around it, so the solution stays maintainable and aligned with future Microsoft updates.',
    metrics: [
      { label: 'Peak demand vs in-house capacity handled by Smart Outsourcing', value: 'Up to 150', suffix: '%' },
      { label: 'Years on Dynamics 365', value: '10', suffix: '+' },
      { label: 'Firm forecast horizon', value: '1', suffix: ' month' },
    ],
    tags: ['Manufacturing', 'D365 Finance and Operations', 'MRP', 'Supply Chain', 'India'],
  },
  {
    // Source: docs/Aplica_Technologies_Case_Study.docx
    slug: 'food-manufacturer-d365-bc-traceability',
    title: 'Business Central Gives a Coffee Manufacturer 20% Better Profitability Visibility and Full Traceability',
    client: 'Leading Coffee Manufacturer, South India',
    country: 'India',
    industry: 'Food and Beverage',
    image: '/images/case-studies/seven-tides.jpg', // OWNER-CONFIRM: replace with a food-manufacturing image
    metaDescription:
      'A South Indian coffee manufacturer moved to Dynamics 365 Business Central: 20% better profitability visibility, 2x faster reporting, full traceability.',
    challenge:
      'A leading coffee manufacturer in South India, running mixed Make-to-Stock and Make-to-Order production across roasting, grinding, blending and packaging, had no real-time profitability visibility. Reporting relied on Excel, inbound quality control was hard to manage, and variances between planned and actual production surfaced too late.',
    solution:
      'We implemented Microsoft Dynamics 365 Business Central with industry-specific enhancements covering the full flow: raw material, quality control, roasting, grinding, blending, packaging and dispatch. The solution adds advanced cost control, integrated quality management, end-to-end traceability and automated analytics and reporting.',
    results:
      'The business gained a 20% improvement in profitability visibility, reporting and decision-making that is twice as fast, and stage-wise and location-wise traceability across production. Planning for Make-to-Stock and Make-to-Order improved, with real-time control of production variances.',
    metrics: [
      { label: 'Improvement in profitability visibility', value: '20', suffix: '%' },
      { label: 'Faster reporting and decision-making', value: '2x', suffix: '' },
      { label: 'Stage-wise and location-wise traceability', value: '100', suffix: '%' },
    ],
    tags: ['Food and Beverage', 'D365 Business Central', 'Manufacturing', 'Traceability', 'India'],
  },
  {
    // Source: docs/Case Study on Service Module for GNE.docx
    slug: 'gne-after-sales-service-d365-bc',
    title: 'Gajra New Energy Runs Inverter After-Sales Service in Standard Business Central',
    client: 'Gajra New Energy',
    country: 'India',
    industry: 'Renewable Energy',
    image: '/images/case-studies/awj-holding.jpg', // OWNER-CONFIRM: replace with a renewable-energy image
    metaDescription:
      'How Gajra New Energy moved Growatt inverter after-sales service from Excel into Dynamics 365 Business Central with minimal customisation.',
    challenge:
      'Gajra New Energy managed after-sales service for Growatt inverters sold to end customers and distributors in Excel. Tracking faulty units, engineer assignments, spare parts and billing back to the manufacturer offered little process visibility, a high chance of errors and limited reporting.',
    solution:
      'We mapped the full service lifecycle into standard Microsoft Dynamics 365 Business Central, using item journals and item reclassification journals rather than heavy customisation: service order creation, customer inward and reverse pickup, transfer to engineers, spare-parts issue, post-repair transfer, dispatch on delivery challan, a zero-value service invoice, and manufacturer billing with a custom statement-of-account report.',
    results:
      'Every step of the service lifecycle is now tracked in the ERP. Manual effort and errors fell, faulty, repaired and replaced inverters are tracked in real time, and management can monitor service costs, spare consumption and profitability from a single system. The minimal-customisation design keeps the solution upgrade-safe.',
    metrics: [
      { label: 'Service lifecycle tracked in ERP', value: 'End-to-end', suffix: '' },
      { label: 'Customisation approach', value: 'Minimal', suffix: '' },
      { label: 'Inverter and spares tracking', value: 'Real', suffix: '-time' },
    ],
    tags: ['Renewable Energy', 'D365 Business Central', 'After-Sales Service', 'India'],
  },
  {
    // No source document. Copy limited to the published client testimonial.
    // OWNER-CONFIRM: products/modules delivered (E-Property 365? D365 F&O?), scope, and consent.
    slug: 'seven-tides-property-uae',
    title: 'A Five-Year ERP Partnership with Seven Tides in Dubai',
    client: 'Seven Tides',
    country: 'UAE',
    industry: 'Real Estate',
    image: '/images/case-studies/seven-tides.jpg',
    metaDescription:
      'Seven Tides in Dubai has worked with Aplica on its Microsoft Dynamics ERP for close to five years. Read what its ERP Project Manager says.',
    challenge:
      'Seven Tides needed a reliable ERP solution provider for a long-running ERP programme supporting its operations in Dubai. Choosing the right partner was, in the words of its ERP Project Manager, one of the main factors for the success of the project.',
    solution:
      'Aplica has supported Seven Tides on its Microsoft Dynamics ERP for close to five years, covering implementation, enhancements and ongoing support.',
    results:
      'Seven Tides continues to work with Aplica after close to five years, and its ERP Project Manager has publicly recommended Aplica’s ERP expertise.',
    metrics: [
      { label: 'Partnership length', value: 'Close to 5', suffix: ' years' },
      { label: 'Market', value: 'Dubai', suffix: ', UAE' },
    ],
    testimonial: {
      quote:
        'I am writing to enthusiastically recommend Aplica Technologies and their ERP expertise, based on our positive experience working with them for close to 5 years now.',
      author: 'Mohammed Shariff',
      role: 'ERP Project Manager, Seven Tides Limited',
    },
    tags: ['Real Estate', 'Microsoft Dynamics 365', 'UAE'],
  },
  {
    // No source document. Copy limited to the published client testimonial.
    // OWNER-CONFIRM: products/modules delivered, number of entities/brands, scope, and consent.
    slug: 'awj-holding-digital-transformation',
    title: 'Three Years Supporting AWJ Holding’s Key Technology Initiatives',
    client: 'AWJ Holding',
    country: 'UAE',
    industry: 'Hospitality',
    image: '/images/case-studies/awj-holding.jpg',
    metaDescription:
      'AWJ Holding has partnered with Aplica for three years on Microsoft Dynamics initiatives. Read what its IT leadership says about the partnership.',
    challenge:
      'AWJ Holding, a UAE hospitality group, needed a dependable technology partner to deliver and support several key business-system initiatives.',
    solution:
      'Over three years, Aplica has worked alongside AWJ Holding’s IT team on Microsoft Dynamics initiatives, providing implementation, technical expertise and ongoing support.',
    results:
      'AWJ Holding’s Senior Manager IT credits Aplica’s professionalism, technical expertise and commitment to quality with contributing to the success of several key initiatives.',
    metrics: [
      { label: 'Partnership length', value: '3', suffix: ' years' },
      { label: 'Market', value: 'UAE', suffix: '' },
    ],
    testimonial: {
      quote:
        'Your team’s professionalism, technical expertise, and commitment to delivering quality solutions have greatly contributed to the success of several key initiatives.',
      author: 'Mohammad Asrawi',
      role: 'Senior Manager, IT, AWJ Holding',
    },
    tags: ['Hospitality', 'Microsoft Dynamics 365', 'UAE'],
  },
  {
    // Source: docs/Case Study_BankIntegration_Bhadrajeet.docx (anonymous client)
    slug: 'bank-integration-d365-bc',
    title: 'API Bank Integration in Business Central Cuts Manual Payment and Reconciliation Effort by About 70%',
    client: 'A services company (name withheld)',
    country: 'India', // OWNER-CONFIRM
    industry: 'Services',
    image: '/images/case-studies/seven-tides.jpg', // OWNER-CONFIRM: replace with a finance/treasury image
    metaDescription:
      'How a custom API bank integration in Dynamics 365 Business Central reduced manual payment and reconciliation effort by about 70%.',
    challenge:
      'The client processed bank transactions manually, including payment uploads and reconciliation. This caused delays and manual errors, and gave no real-time visibility of bank balances or transaction status.',
    solution:
      'We built a custom bank integration using API-based communication between Microsoft Dynamics 365 Business Central and the bank: automated generation and transmission of payment files, automated bank statement import and reconciliation, validation checks before transactions are processed, and error handling with logging for failed transactions. The work covered different bank file formats, secure authentication and connectivity, reconciliation mismatches and performance at high transaction volumes.',
    results:
      'Manual effort in payment processing and reconciliation fell by approximately 70%. Accuracy improved, transactions are processed faster with better visibility of bank operations, and financial control and audit tracking are stronger.',
    metrics: [
      { label: 'Less manual effort in payments and reconciliation', value: '~70', suffix: '%' },
      { label: 'Validation before processing', value: 'Automated', suffix: '' },
      { label: 'Failed-transaction handling', value: 'Logged', suffix: '' },
    ],
    tags: ['D365 Business Central', 'Bank Integration', 'APIs', 'Finance'],
  },
]
