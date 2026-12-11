import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { coreServices } from '@/data/services'
import { industries } from '@/data/industries'
import { ServiceIcon } from './ServiceIcon'

/**
 * Homepage services (section 3 of 5): six compact cards, one line each, linking
 * to their block on /solutions, plus one row of industry chips.
 * When the /solutions/[slug] pillar pages ship, change the hrefs here.
 */
export function ServicesGrid() {
  return (
    <section id="services" className="section-padding section-alt" aria-labelledby="services-heading">
      <div className="container-xl">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow">What we do</span>
            <h2
              id="services-heading"
              className="mt-4 font-display font-extrabold text-slate-900"
              style={{ fontSize: 'clamp(1.875rem, 3.5vw, 2.75rem)', lineHeight: 1.1, letterSpacing: '-0.025em' }}
            >
              One partner for your Dynamics 365 ERP
            </h2>
          </div>
          <Link
            href="/solutions"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-blue-600 hover:underline"
            data-cta="services_all"
          >
            All services <ArrowRight size={14} aria-hidden />
          </Link>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coreServices.map((s) => (
            <li key={s.id}>
              <Link
                href={`/solutions#${s.id}`}
                className="group flex h-full gap-4 rounded-2xl bg-white p-5 transition-shadow hover:shadow-lg"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05), 0 6px 18px rgba(0,0,0,0.05)' }}
                data-cta={`services_${s.id.replace(/-/g, '_')}`}
              >
                <ServiceIcon name={s.icon} />
                <span className="flex flex-col">
                  <span className="font-display text-base font-bold text-slate-900 group-hover:text-blue-700">
                    {s.name}
                  </span>
                  <span className="mt-1 text-sm leading-relaxed text-slate-500">{s.oneLiner}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <p className="text-sm font-semibold text-slate-500">Industries we know well</p>
          <ul className="flex flex-wrap justify-center gap-2">
            {industries.map((ind) => (
              <li key={ind.id}>
                <Link
                  href={`/industries#${ind.id}`}
                  className="inline-flex rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:border-blue-300 hover:text-blue-700"
                >
                  {ind.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
