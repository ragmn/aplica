import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { industries } from '@/data/industries'
import { caseStudies } from '@/data/caseStudies'
import { JsonLd } from '@/components/common/JsonLd'
import { ConversionBlock } from '@/components/sections/ConversionBlock'
import { breadcrumbSchema } from '@/lib/schema'
import { stats } from '@/data/company'
import { PRIMARY_CTA } from '@/data/navigation'

export const metadata: Metadata = {
  title: 'Dynamics 365 for Construction, Real Estate, Distribution & Manufacturing',
  description: `Industry-ready Microsoft Dynamics 365 for construction, real estate, trading and distribution, retail, financial services and manufacturing in the GCC and India. ${stats.yearsExperience}+ years of Dynamics experience.`,
  alternates: { canonical: '/industries' },
}

/** Proof per industry (case study slugs from data/caseStudies.ts). */
const industryCaseStudies: Record<string, string[]> = {
  construction: [],
  distribution: [],
  'real-estate': ['seven-tides-property-uae'],
  ecommerce: [],
  'financial-services': ['bank-integration-d365-bc'],
  manufacturing: ['sdpl-manufacturing-mrp-d365', 'food-manufacturer-d365-bc-traceability'],
}

export default function IndustriesPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'Home', href: '/' }, { name: 'Industries', href: '/industries' }])} />

      {/* Hero */}
      <section
        className="relative overflow-hidden pt-20 pb-16"
        style={{ background: 'linear-gradient(145deg, #f0f7ff 0%, #fafcff 55%, #f5f0ff 100%)' }}
      >
        <div className="container-xl relative">
          <span className="eyebrow">Industries</span>
          <h1
            className="mt-5 max-w-3xl font-display font-extrabold text-slate-900"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 3.5rem)', lineHeight: 1.05, letterSpacing: '-0.03em' }}
          >
            Dynamics 365 configured for how your industry works
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-500">
            Industry templates and our own E-Property 365 and E-Construct 365 modules mean less
            custom work and a faster path to go-live.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Jump to an industry">
            {industries.map((ind) => (
              <li key={ind.id}>
                <a
                  href={`#${ind.id}`}
                  className="inline-flex rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:border-blue-300 hover:text-blue-700"
                >
                  {ind.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Industry blocks */}
      <section className="section-padding bg-white" aria-label="Industries we serve">
        <div className="container-xl grid gap-6 md:grid-cols-2">
          {industries.map((ind) => {
            const proof = (industryCaseStudies[ind.id] ?? [])
              .map((slug) => caseStudies.find((c) => c.slug === slug))
              .filter((c): c is (typeof caseStudies)[number] => Boolean(c))
            return (
              <article
                key={ind.id}
                id={ind.id}
                className="flex flex-col rounded-3xl p-7"
                style={{ background: '#f8faff', boxShadow: 'inset 0 0 0 1px rgba(0,108,247,0.10)' }}
              >
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">{ind.subtitle}</p>
                <h2 className="mt-2 font-display text-xl font-bold text-slate-900">{ind.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{ind.description}</p>

                <div className="mt-5 grid flex-1 gap-5 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">Common problems</p>
                    <ul className="space-y-2">
                      {ind.challenges.slice(0, 3).map((c) => (
                        <li key={c} className="flex items-start gap-2 text-sm text-slate-600">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" aria-hidden />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">What we deliver</p>
                    <ul className="space-y-2">
                      {ind.solutions.slice(0, 3).map((s) => (
                        <li key={s} className="flex items-start gap-2 text-sm text-slate-600">
                          <Check size={14} className="mt-0.5 shrink-0 text-cta" aria-hidden />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link
                    href={PRIMARY_CTA.href}
                    className="btn-primary"
                    data-cta={`industries_${ind.id.replace(/-/g, '_')}_primary`}
                  >
                    {PRIMARY_CTA.label}
                    <ArrowRight size={14} aria-hidden />
                  </Link>
                  {proof.map((cs) => (
                    <Link
                      key={cs.slug}
                      href={`/case-studies/${cs.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
                    >
                      Case study: {cs.client}
                      <ArrowRight size={13} aria-hidden />
                    </Link>
                  ))}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <ConversionBlock
        location="industries"
        heading="Don't see your industry?"
        intro="We have delivered Dynamics 365 well beyond these sectors. Tell us about your business and we will share relevant experience from the GCC and India."
      />
    </>
  )
}
