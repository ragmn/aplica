import type { Metadata } from 'next'
import { SITE_URL } from '@/data/company'
import { HeroSection } from '@/components/sections/HeroSection'
import { TrustBar } from '@/components/sections/TrustBar'
import { ServicesGrid } from '@/components/sections/ServicesGrid'
import { CaseStudiesPreview } from '@/components/sections/CaseStudiesPreview'
import { FinalCTASection } from '@/components/sections/FinalCTASection'

export const metadata: Metadata = {
  title: { absolute: 'Dynamics 365 Partner in UAE, Saudi Arabia & India | Aplica' },
  description:
    'Microsoft Dynamics 365 partner for the UAE, Saudi Arabia, the GCC and India: Business Central, Finance & Operations and CRM, ZATCA and GST ready.',
  alternates: {
    canonical: SITE_URL,
  },
}

/**
 * Homepage: five sections, one job each (marketing/content-strategy.md §2.1).
 * Do not add a sixth without removing one. Guides live on /insights#resources,
 * FAQs on /contact#faq. Statically generated; all sections are server
 * components except the contact form.
 */
export default function HomePage() {
  return (
    <>
      {/* 1. Value proposition, primary CTA + WhatsApp, proof chips */}
      <HeroSection />

      {/* 2. Client names + credentials */}
      <TrustBar />

      {/* 3. Six core services + industry chips (#services) */}
      <ServicesGrid />

      {/* 4. Proof: 2 case studies + 1 testimonial (#case-studies) */}
      <CaseStudiesPreview />

      {/* 5. Contact form + direct lines + cost-guide link (#contact) */}
      <FinalCTASection />
    </>
  )
}
