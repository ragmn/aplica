import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { caseStudies } from '@/data/caseStudies'
import { stats } from '@/data/company'
import { cn } from '@/lib/utils'
import { Reveal } from '@/components/common/Reveal'

/**
 * Homepage proof (#case-studies): one featured case study and two more,
 * GCC first, then India. Metrics come from data/caseStudies.ts only.
 */
const featuredSlugs = [
  'seven-tides-property-uae',
  'food-manufacturer-d365-bc-traceability',
  'sdpl-manufacturing-mrp-d365',
]

export function CaseStudiesPreview() {
  const picks = featuredSlugs
    .map((slug) => caseStudies.find((c) => c.slug === slug))
    .filter((c): c is (typeof caseStudies)[number] => Boolean(c))
  const items = picks.length === 3 ? picks : caseStudies.slice(0, 3)

  return (
    <section id="case-studies" className="section-padding bg-[#080809]" aria-labelledby="case-studies-heading">
      <div className="container-xl">
        <div className="mb-14 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow">Proven delivery</span>
            <h2 id="case-studies-heading" className="display-lg mt-5 text-white">
              Real implementations. <span className="gradient-text-red">Measurable outcomes.</span>
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-white/55">
              {stats.projectsDelivered} Dynamics projects across manufacturing, food and beverage, real estate,
              energy and services in the GCC and India.
            </p>
          </div>

          <Link
            href="/case-studies"
            data-cta="case_studies_all"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/5 hover:ring-brand-500/60"
          >
            All case studies
            <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {items.map((cs, i) => {
            const metric = cs.metrics[0]
            const featured = i === 0
            return (
              <Reveal as="article" key={cs.slug} delay={i * 0.08} className={cn(featured && 'lg:row-span-2')}>
                <Link
                  href={`/case-studies/${cs.slug}`}
                  className={cn(
                    'card-dark group flex h-full flex-col overflow-hidden',
                    featured ? 'min-h-[30rem]' : 'min-h-[16rem]',
                  )}
                  aria-label={`Read the case study: ${cs.title}`}
                >
                  <div className={cn('relative w-full flex-1 overflow-hidden', featured ? 'min-h-[18rem]' : 'min-h-[10rem]')}>
                    <Image
                      src={cs.image}
                      alt=""
                      fill
                      className="object-cover opacity-70 grayscale-[35%] transition duration-700 group-hover:scale-105 group-hover:opacity-90 group-hover:grayscale-0"
                      sizes={featured ? '(max-width: 1024px) 100vw, 50vw' : '(max-width: 1024px) 100vw, 25vw'}
                    />
                    <div
                      className="absolute inset-0"
                      style={{ background: 'linear-gradient(180deg, rgba(8,8,9,0) 30%, rgba(8,8,9,0.95) 100%)' }}
                    />
                    <div className="absolute left-5 top-5 flex gap-2">
                      <span className="rounded-full bg-black/50 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur">
                        {cs.industry}
                      </span>
                      <span className="rounded-full bg-brand-600/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                        {cs.country}
                      </span>
                    </div>
                  </div>

                  <div className="relative flex flex-col gap-4 p-7 md:flex-row md:items-end md:justify-between">
                    <div className="max-w-xl">
                      <p className="text-xs font-semibold uppercase tracking-wider text-white/40">{cs.client}</p>
                      <h3
                        className={cn(
                          'mt-2 font-display font-bold leading-snug text-white transition-colors group-hover:text-brand-300',
                          featured ? 'text-2xl' : 'text-lg',
                        )}
                      >
                        {cs.title}
                      </h3>
                    </div>
                    {metric && (
                      <div className="shrink-0 md:text-right">
                        <p className="font-display text-4xl font-extrabold leading-none tracking-tight text-brand-500">
                          {metric.value}
                          <span className="text-2xl">{metric.suffix}</span>
                        </p>
                        <p className="mt-1 max-w-[10rem] text-xs text-white/50 md:ml-auto">{metric.label}</p>
                      </div>
                    )}
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
