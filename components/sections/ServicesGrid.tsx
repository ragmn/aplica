import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { servicePillars, shortServiceName } from '@/data/services'
import { industries } from '@/data/industries'
import { cn } from '@/lib/utils'
import { Reveal } from '@/components/common/Reveal'
import { ServiceIcon } from './ServiceIcon'

/**
 * Homepage services (#services): five pillars in a bento grid, each listing the
 * services inside it (links to their block on /solutions), plus industry chips.
 */
const spans = ['lg:col-span-4', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2']

export function ServicesGrid() {
  return (
    <section id="services" className="section-padding relative bg-[#080809]" aria-labelledby="services-heading">
      <div className="container-xl">
        <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <span className="eyebrow">What we do</span>
            <h2 id="services-heading" className="display-lg mt-5 text-white">
              Everything Dynamics 365, <span className="text-white/40">from one accountable partner</span>
            </h2>
          </div>
          <Link
            href="/solutions"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/5 hover:ring-brand-500/60"
            data-cta="services_all"
          >
            All services
            <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>

        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          {servicePillars.map((pillar, i) => (
            <Reveal as="li" key={pillar.id} delay={i * 0.06} className={cn(spans[i], i === 0 && 'md:col-span-2')}>
              <div className="card-dark spotlight group flex h-full flex-col overflow-hidden p-7 md:p-8">
                <div className="flex items-start justify-between">
                  <ServiceIcon name={pillar.icon} size={22} className="h-12 w-12" />
                  <span className="font-display text-sm font-bold text-white/25">0{i + 1}</span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-white">{pillar.name}</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-white/55">{pillar.tagline}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {pillar.serviceIds.map((id) => (
                    <li key={id}>
                      <Link
                        href={`/solutions#${id}`}
                        className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] px-3.5 py-1.5 text-[13px] font-medium text-white/75 ring-1 ring-white/10 transition-colors hover:bg-brand-600/15 hover:text-white hover:ring-brand-500/50"
                        data-cta={`services_${id.replace(/-/g, '_')}`}
                      >
                        {shortServiceName(id)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </ul>

        <div className="mt-14 flex flex-col gap-4 md:flex-row md:items-center">
          <p className="shrink-0 text-sm font-semibold text-white/45">Industries we know well</p>
          <ul className="flex flex-wrap gap-2">
            {industries.map((ind) => (
              <li key={ind.id}>
                <Link
                  href={`/industries#${ind.id}`}
                  className="group inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium text-white/65 ring-1 ring-white/10 transition-colors hover:text-white hover:ring-brand-500/50"
                >
                  {ind.title}
                  <ArrowRight size={12} className="text-brand-500 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
