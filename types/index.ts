// ─── Core Types ──────────────────────────────────────────────────────────────

/** Countries a case study or testimonial can be tagged with (GCC + India only). */
export type ClientCountry = 'UAE' | 'KSA' | 'Qatar' | 'Oman' | 'Kuwait' | 'Bahrain' | 'India'

export interface NavItem {
  label: string
  href: string
  children?: NavItem[]
}

export interface ServiceItem {
  id: string
  icon: string // lucide icon name
  title: string
  excerpt: string
  description: string
  benefits: string[]
  href: string
  category: 'erp' | 'powerbi' | 'webmobile'
}

export interface Industry {
  id: string
  title: string
  subtitle: string
  description: string
  icon: string
  image: string
  challenges: string[]
  solutions: string[]
  cta: string
}

export interface CaseStudy {
  slug: string
  title: string
  client: string
  country: ClientCountry
  industry: string
  image: string
  logoSrc?: string
  challenge: string
  solution: string
  results: string
  /** Short, CTA-led meta description (≤160 chars). Falls back to `challenge`. */
  metaDescription?: string
  /**
   * Outcome highlights. Numeric values only when backed by a source document;
   * otherwise qualitative. At least one entry is required (cards lead with [0]).
   */
  metrics: {
    label: string
    value: string
    suffix?: string
  }[]
  testimonial?: {
    quote: string
    author: string
    role: string
  }
  tags: string[]
}

export interface Testimonial {
  id: string
  quote: string
  author: string
  role: string
  company: string
  country: ClientCountry
  logoSrc?: string
  avatarSrc?: string
}

export interface LeadMagnet {
  id: string
  icon: string
  title: string
  description: string
  fileName: string // served via the gated download route (see LEADS builder)
  category: 'guide' | 'calculator' | 'checklist'
  /** Internal note: content of the file must be rebuilt before launch. */
  contentStatus?: 'current' | 'needs-rebuild'
}

export interface InsightPost {
  slug: string
  title: string
  excerpt: string
  category: 'TOFU' | 'MOFU' | 'BOFU'
  readingTime: number // minutes
  publishedAt: string // ISO date
  author: string
  coverImage: string
  tags: string[]
}

export interface Stat {
  value: number
  suffix: string
  label: string
}

export interface ProcessStep {
  number: string
  title: string
  description: string
}
