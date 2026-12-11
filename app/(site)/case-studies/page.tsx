import type { Metadata } from 'next'
import { caseStudies } from '@/data/caseStudies'
import { CaseStudyCard } from '@/components/common/CaseStudyCard'
import { JsonLd } from '@/components/common/JsonLd'
import { breadcrumbSchema } from '@/lib/schema'
import { ConversionBlock } from '@/components/sections/ConversionBlock'
import { stats } from '@/data/company'

export const metadata: Metadata = {
  title: 'Dynamics 365 Case Studies – GCC and India',
  description:
    'Microsoft Dynamics 365 Business Central and Finance & Operations projects delivered by Aplica for clients in the UAE and India: manufacturing, food and beverage, renewable energy, real estate, hospitality and finance.',
  alternates: { canonical: '/case-studies' },
}

export default function CaseStudiesPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'Home', href: '/' }, { name: 'Case Studies', href: '/case-studies' }])} />

      {/* Hero */}
      <section
        className="relative overflow-hidden pt-24 pb-20"
        style={{ background: 'linear-gradient(145deg, #f0f7ff 0%, #fafcff 55%, #f5f0ff 100%)' }}
      >
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, rgba(0,108,247,0.15) 0%, transparent 70%)' }}
          aria-hidden
        />
        <div className="container-xl relative text-center">
          <span className="eyebrow mb-5">Case Studies</span>
          <h1
            className="mt-5 font-display font-extrabold text-slate-900"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)', lineHeight: 1.05, letterSpacing: '-0.03em' }}
          >
            Dynamics 365 projects in the GCC and India
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-500">
            {stats.projectsDelivered} projects delivered since {stats.foundedYear}. Here are some of
            the clients and results behind that number.
          </p>
        </div>
      </section>

      {/* Grid */}
      <section className="section-padding section-alt">
        <div className="container-xl">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {caseStudies.map((cs, i) => (
              <CaseStudyCard key={cs.slug} caseStudy={cs} index={i} />
            ))}
          </div>
        </div>
      </section>

      <ConversionBlock
        location="case_studies"
        tone="light"
        heading="Want results like these?"
        intro="Tell us about your business and we will share the most relevant project experience for your market and industry."
      />
    </>
  )
}
