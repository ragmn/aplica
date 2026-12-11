import { NavItem } from '@/types'

/**
 * Site navigation. See marketing/content-strategy.md §2.2:
 * at most 5 primary items, plus WhatsApp and ONE primary CTA in the header.
 * Careers / staff augmentation live in the footer only.
 */

/** The one primary CTA used site-wide (content-strategy.md §3). */
export const PRIMARY_CTA = {
  label: 'Book a free consultation',
  /** Off-homepage destination. On pages with an inline form, use '#contact'. */
  href: '/contact#form',
} as const

export const SECONDARY_CTA_LABEL = 'Chat on WhatsApp'
export const RESOURCES_HREF = '/insights#resources'
/** Public response-time promise. Keep identical everywhere. */
export const RESPONSE_PROMISE = 'We reply within one business day.'

/** The six core services, in the order used on the homepage, menu and footer. */
export const coreServiceLinks = [
  { label: 'Business Central', href: '/solutions#business-central' },
  { label: 'Finance & Operations', href: '/solutions#finance-operations' },
  { label: 'Dynamics 365 CRM', href: '/solutions#crm-automation' },
  { label: 'Upgrades & migrations (NAV, GP, AX)', href: '/solutions#integration-migration' },
  { label: 'E-invoicing & localisation', href: '/solutions#e-invoicing' },
  { label: 'Support & AMC', href: '/solutions#support' },
]

export const navigation: NavItem[] = [
  {
    label: 'Services',
    href: '/solutions',
    children: [...coreServiceLinks, { label: 'All services', href: '/solutions' }],
  },
  {
    label: 'Industries',
    href: '/industries',
    children: [
      { label: 'Construction & Contracting', href: '/industries#construction' },
      { label: 'Real Estate & Property', href: '/industries#real-estate' },
      { label: 'Trading & Distribution', href: '/industries#distribution' },
      { label: 'Manufacturing', href: '/industries#manufacturing' },
      { label: 'Retail & E-Commerce', href: '/industries#ecommerce' },
      { label: 'Financial Services', href: '/industries#financial-services' },
    ],
  },
  { label: 'Case studies', href: '/case-studies' },
  { label: 'Insights', href: '/insights' },
  { label: 'About', href: '/about' },
]

export const footerLinks = {
  solutions: [...coreServiceLinks, { label: 'All services', href: '/solutions' }],
  company: [
    { label: 'About us', href: '/about' },
    { label: 'Case studies', href: '/case-studies' },
    { label: 'Industries', href: '/industries' },
    { label: 'Contact', href: '/contact' },
    { label: 'Careers', href: '/hire' },
    { label: 'Hire D365 consultants', href: '/hire/erp-engineers' },
  ],
  resources: [
    { label: 'Insights', href: '/insights' },
    { label: 'Free guides', href: RESOURCES_HREF },
    { label: 'FAQ', href: '/contact#faq' },
  ],
}
