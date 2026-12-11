import { Stat, ProcessStep, LeadMagnet } from '@/types'
import { stats as companyStats } from '@/data/company'

/** Parse a company stat such as '200+' or '98%' into the numeric Stat shape. */
function toStat(raw: string | number, label: string): Stat {
  const text = String(raw)
  const value = parseInt(text, 10)
  return { value, suffix: text.slice(String(value).length), label }
}

/** Headline stats — always derived from data/company.ts (single source of truth). */
export const stats: Stat[] = [
  toStat(companyStats.projectsDelivered, 'Projects Delivered'),
  toStat(companyStats.countriesServed, 'Countries Served'),
  toStat(`${companyStats.yearsExperience}+`, 'Years of Dynamics Experience'),
  toStat(companyStats.clientRetention, 'Client Retention Rate'),
]

export const implementationSteps: ProcessStep[] = [
  {
    number: '01',
    title: 'Discovery & Scoping',
    description:
      'We map your current processes, identify gaps, and define a fixed-scope statement of work — no surprises.',
  },
  {
    number: '02',
    title: 'Configuration & Build',
    description:
      'Our architects configure Dynamics 365 using pre-built industry accelerators and GCC or India localisation, reducing configuration effort.',
  },
  {
    number: '03',
    title: 'Data Migration & Testing',
    description:
      'Clean, validated data migration with automated reconciliation checks. User Acceptance Testing with your team.',
  },
  {
    number: '04',
    title: 'Training & Change Management',
    description:
      'Role-based training programmes ensuring adoption. Change champions embedded within your team.',
  },
  {
    number: '05',
    title: 'Go-Live & Hypercare',
    description:
      'Supported go-live with on-site or remote hypercare, planned to minimise disruption to day-to-day operations.',
  },
]

export const leadMagnets: LeadMagnet[] = [
  {
    id: 'cost-guide',
    icon: 'BookOpen',
    title: 'Dynamics 365 Implementation Cost Guide',
    description:
      'Licensing options, implementation cost drivers and total cost of ownership for Business Central and Finance & Operations in the GCC and India.',
    // Keep id + fileName unchanged: the gated download route relies on them.
    // OWNER-CONFIRM: the PDF itself is still the old edition (old-market currency and
    // tax content). It must be rebuilt for GCC/India (USD/AED/SAR/INR; BC list price
    // USD 80 Essentials / USD 110 Premium per user/month from 1 Nov 2025) before launch.
    fileName: 'D365_Cost_Guide_UK_Europe.pdf',
    category: 'guide',
    contentStatus: 'needs-rebuild',
  },
  {
    id: 'roi-calculator',
    icon: 'Calculator',
    title: 'ERP ROI Calculation Template',
    description:
      'A structured spreadsheet template to build your internal ERP business case.',
    // OWNER-CONFIRM: file still uses old-market currency columns; rebuild as .xlsx in USD/AED/SAR/INR.
    fileName: 'ERP_ROI_Calculator_Template.csv',
    category: 'calculator',
    contentStatus: 'needs-rebuild',
  },
  {
    id: 'migration-checklist',
    icon: 'ClipboardCheck',
    title: 'D365 Migration Readiness Checklist',
    description:
      '47-point checklist covering data readiness, team skills, integration requirements, and go-live criteria.',
    // OWNER-CONFIRM: replace legacy tax items with ZATCA Phase 2, UAE PINT-AE and India GST IRP items.
    fileName: 'D365_Migration_Readiness_Checklist.pdf',
    category: 'checklist',
    contentStatus: 'needs-rebuild',
  },
]
