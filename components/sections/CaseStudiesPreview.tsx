import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { caseStudies } from '@/data/caseStudies'
import { testimonials } from '@/data/testimonials'
import { CaseStudyCard } from '@/components/common/CaseStudyCard'
import { TestimonialCard } from '@/components/common/TestimonialCard'
import type { CaseStudy, Testimonial } from '@/types'

/**
 * Homepage proof (section 4 of 5): two case studies (one GCC, one India) and
 * one testimonial. When a documented GCC case study with metrics is approved,
 * put its slug first.
 */
const FEATURED_CASE_STUDY_SLUGS = ['seven-tides-property-uae', 'food-manufacturer-d365-bc-traceability']
const FEATURED_TESTIMONIAL_ID = 'albaddad'

function pick<T>(items: T[], keys: string[], keyOf: (item: T) => string, count: number): T[] {
  const chosen = keys
    .map((key) => items.find((item) => keyOf(item) === key))
    .filter((item): item is T => Boolean(item))
  const rest = items.filter((item) => !chosen.includes(item))
  return [...chosen, ...rest].slice(0, count)
}

export function CaseStudiesPreview() {
  const featuredCases = pick<CaseStudy>(caseStudies, FEATURED_CASE_STUDY_SLUGS, (c) => c.slug, 2)
  const [quote] = pick<Testimonial>(testimonials, [FEATURED_TESTIMONIAL_ID], (t) => t.id, 1)

  return (
    <section
      id="case-studies"
      className="section-padding section-dark"
      aria-labelledby="case-studies-heading"
    >
      <div className="container-xl">
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow" style={{ color: '#6eaaff' }}>
              Client results
            </span>
            <h2
              id="case-studies-heading"
              className="mt-4 font-display font-extrabold text-white"
              style={{ fontSize: 'clamp(1.875rem, 3.5vw, 2.75rem)', lineHeight: 1.1, letterSpacing: '-0.025em' }}
            >
              Proven in the GCC and India
            </h2>
          </div>
          <Link
            href="/case-studies"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/30"
            data-cta="proof_all_case_studies"
          >
            All case studies
            <ArrowRight size={14} aria-hidden />
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {featuredCases.map((cs) => (
            <CaseStudyCard key={cs.slug} caseStudy={cs} />
          ))}
          {quote && <TestimonialCard testimonial={quote} />}
        </div>
      </div>
    </section>
  )
}
