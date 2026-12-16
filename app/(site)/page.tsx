import type { Metadata } from 'next'
import { SITE_URL } from '@/data/company'
import { HeroSection } from '@/components/sections/HeroSection'
import { TrustBar } from '@/components/sections/TrustBar'
import { ServicesGrid } from '@/components/sections/ServicesGrid'
import { WhyAplicaSection } from '@/components/sections/WhyAplicaSection'
import { CaseStudiesPreview } from '@/components/sections/CaseStudiesPreview'
import { TestimonialsSection } from '@/components/sections/TestimonialsSection'
import { LeadMagnetsSection } from '@/components/sections/LeadMagnetsSection'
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
 * Homepage (Dec 2026 premium redesign, black + red). Six bands, one job each:
 * hero (+ client strip), services, why Aplica, proof (case studies +
 * testimonials), free guides, contact. Testimonials and the gated downloads
 * were restored at the owner's request (2026-12-11). Downloads submit through
 * /api/lead to the HubSpot lead-magnet form, then deliver a signed file link.
 * FAQs live on /contact#faq.
 */
export default function HomePage() {
  return (
    <>
      {/* 1. Value proposition, primary CTA + WhatsApp, confirmed stats */}
      <HeroSection />
      {/*    …continued: client names + credentials marquee */}
      <TrustBar />

      {/* 2. Five service pillars + industry chips (#services) */}
      <ServicesGrid />

      {/* 3. Differentiators + how we work (#why) */}
      <WhyAplicaSection />

      {/* 4. Proof: case studies (#case-studies) + testimonials (#testimonials) */}
      <CaseStudiesPreview />
      <TestimonialsSection />

      {/* 5. Gated guides: HubSpot lead-magnet form → signed download (#resources) */}
      <LeadMagnetsSection formLocation="home_resources" />

      {/* 6. Contact form + direct lines (#contact) */}
      <FinalCTASection />
    </>
  )
}
