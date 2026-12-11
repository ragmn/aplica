import type { Metadata } from 'next'
import { SITE_URL } from '@/data/company'
import { HeroSection } from '@/components/sections/HeroSection'
import { TrustBar } from '@/components/sections/TrustBar'
import { ServicesGrid } from '@/components/sections/ServicesGrid'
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
 * Homepage sections, one job each. Testimonials and the gated downloads were
 * restored at the owner's request (2026-12-11). Downloads submit through
 * /api/lead to the HubSpot lead-magnet form, then deliver a signed file link.
 * FAQs live on /contact#faq.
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

      {/* 4. Case studies with results (#case-studies) */}
      <CaseStudiesPreview />

      {/* 5. Client testimonials carousel (#testimonials) */}
      <TestimonialsSection />

      {/* 6. Gated guides: HubSpot lead-magnet form → signed download (#resources) */}
      <LeadMagnetsSection formLocation="home_resources" />

      {/* 7. Contact form + direct lines (#contact) */}
      <FinalCTASection />
    </>
  )
}
