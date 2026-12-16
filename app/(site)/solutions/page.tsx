import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import {
  coreServices,
  relatedServices,
  deliveryPrinciples,
  differentiators,
  servicePillars,
  type CoreService,
  type RelatedService,
} from '@/data/services'
import { caseStudies } from '@/data/caseStudies'
import { implementationSteps } from '@/data/content'
import { primaryOffice, whatsappLink } from '@/data/company'
import { PRIMARY_CTA, SECONDARY_CTA_LABEL } from '@/data/navigation'
import { ProcessTimeline } from '@/components/common/ProcessTimeline'
import { JsonLd } from '@/components/common/JsonLd'
import { ServiceIcon } from '@/components/sections/ServiceIcon'
import { ConversionBlock } from '@/components/sections/ConversionBlock'
import { PageHero } from '@/components/sections/PageHero'
import { serviceSchema, faqSchema, breadcrumbSchema, homepageFaqs } from '@/lib/schema'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

export const metadata: Metadata = {
  title: 'Dynamics 365 Services – ERP, CRM, Payroll, E-invoicing, Azure and AMC',
  description:
    'End-to-end Dynamics 365 services for the UAE, Saudi Arabia, the GCC and India: Business Central, Finance & Operations, CRM, GCC payroll, e-invoicing, Power Platform, Azure, Copilot and support.',
  alternates: { canonical: '/solutions' },
}

const solutionsFaqQuestions = [
  'How much does a Dynamics 365 implementation cost?',
  'How long does a Microsoft Dynamics 365 implementation take?',
  'We run Dynamics NAV, GP or AX 2012. When should we upgrade?',
  'Is Microsoft Dynamics 365 suitable for small and mid-sized businesses?',
  'Can you migrate our data from an existing ERP system?',
]
const solutionsFaqs = homepageFaqs.filter((f) => solutionsFaqQuestions.includes(f.question))

const whatsappMessage = 'Hi Aplica, I would like to discuss a Dynamics 365 project.'

const coreById = new Map(coreServices.map((s) => [s.id, s]))
const relatedById = new Map(relatedServices.map((s) => [s.id, s]))

/** Hidden extra anchors so legacy links (#smb, #supply-chain, #power-bi, …) keep working. */
function AliasAnchors({ ids }: { ids?: string[] }) {
  if (!ids?.length) return null
  return (
    <>
      {ids.map((id) => (
        <span key={id} id={id} className="block h-0" aria-hidden />
      ))}
    </>
  )
}

function CoreServiceCard({ service }: { service: CoreService }) {
  const proof = service.caseStudySlugs.map((slug) => caseStudies.find((c) => c.slug === slug)).find(Boolean)
  const key = service.id.replace(/-/g, '_')
  return (
    <article id={service.id} className="card-dark spotlight flex flex-col p-7 md:p-9">
      <AliasAnchors ids={service.aliases} />
      <div className="flex items-center gap-4">
        <ServiceIcon name={service.icon} />
        <h3 className="font-display text-2xl font-bold tracking-tight text-white">{service.name}</h3>
      </div>
      <p className="mt-5 text-base leading-relaxed text-white/70">{service.oneLiner}</p>
      <p className="mt-3 text-sm leading-relaxed text-white/50">
        <span className="font-semibold text-white/80">Who it’s for: </span>
        {service.forWho}
      </p>
      <ul className="mt-6 grid gap-3">
        {service.bullets.map((b) => (
          <li key={b} className="flex items-start gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600/20 text-brand-400">
              <Check size={12} aria-hidden />
            </span>
            <span className="text-sm text-white/70">{b}</span>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/[0.07] pt-6">
        <Link href={PRIMARY_CTA.href} className="btn-primary" data-cta={`solutions_${key}_primary`}>
          {PRIMARY_CTA.label}
          <ArrowRight size={14} aria-hidden />
        </Link>
        {proof && (
          <Link
            href={`/case-studies/${proof.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 transition-colors hover:text-white"
            data-cta={`solutions_${key}_case_study`}
          >
            Case study: {proof.client}
            <ArrowUpRight size={14} className="text-brand-500" aria-hidden />
          </Link>
        )}
      </div>
    </article>
  )
}

function RelatedServiceCard({ service }: { service: RelatedService }) {
  const key = service.id.replace(/-/g, '_')
  return (
    <article id={service.id} className="card-dark spotlight flex flex-col p-7">
      <AliasAnchors ids={service.aliases} />
      <ServiceIcon name={service.icon} />
      <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-white">{service.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-white/60">{service.summary}</p>
      <Link
        href={PRIMARY_CTA.href}
        className="group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-400 hover:text-brand-300"
        data-cta={`solutions_${key}_primary`}
      >
        Talk to a specialist
        <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </article>
  )
}

export default function SolutionsPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'Home', href: '/' }, { name: 'Services', href: '/solutions' }])} />
      <JsonLd data={faqSchema(solutionsFaqs)} />
      {coreServices.map((s) => (
        <JsonLd
          key={s.id}
          data={serviceSchema({
            name: s.name,
            description: s.oneLiner,
            serviceType: 'Microsoft Dynamics 365 ERP consulting',
            url: `/solutions#${s.id}`,
          })}
        />
      ))}
      {relatedServices.map((s) => (
        <JsonLd
          key={s.id}
          data={serviceSchema({
            name: s.name,
            description: s.summary,
            serviceType: 'Microsoft Dynamics 365 consulting',
            url: `/solutions#${s.id}`,
          })}
        />
      ))}

      <PageHero
        eyebrow="Services"
        title={
          <>
            One partner for the <span className="gradient-text-red">whole Dynamics 365 journey</span>
          </>
        }
        intro="From licensing and implementation to payroll, e-invoicing, Power Platform, Azure and long-term support: delivered end to end by our own consultants in Dubai and Bengaluru."
      >
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link href={PRIMARY_CTA.href} className="btn-primary px-8 py-4" data-cta="solutions_hero_primary">
            {PRIMARY_CTA.label}
            <ArrowRight size={15} aria-hidden />
          </Link>
          <a
            href={whatsappLink(primaryOffice, whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost-dark px-8 py-4"
            data-cta="solutions_hero_whatsapp"
          >
            <WhatsAppIcon size={15} />
            {SECONDARY_CTA_LABEL}
          </a>
        </div>
        <ul className="mt-12 flex flex-wrap gap-2" aria-label="Jump to a service area">
          {servicePillars.map((p, i) => (
            <li key={p.id}>
              <a
                href={`#${p.id}`}
                className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/75 ring-1 ring-white/10 transition-colors hover:text-white hover:ring-brand-500/60"
              >
                <span className="font-display text-xs font-bold text-brand-500">0{i + 1}</span>
                {p.name}
              </a>
            </li>
          ))}
        </ul>
      </PageHero>

      {/* Differentiators */}
      <section className="bg-[#080809] py-14" aria-label="Why clients choose Aplica">
        <div className="container-xl grid gap-px overflow-hidden rounded-3xl bg-white/[0.07] ring-1 ring-white/[0.07] md:grid-cols-3">
          {differentiators.map((d) => (
            <div key={d.title} className="bg-[#0b0b0d] p-7">
              <h2 className="font-display text-lg font-bold text-white">{d.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/50">{d.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pillars */}
      {servicePillars.map((pillar, i) => {
        const core = pillar.serviceIds.map((id) => coreById.get(id)).filter((s): s is CoreService => !!s)
        const related = pillar.serviceIds.map((id) => relatedById.get(id)).filter((s): s is RelatedService => !!s)
        return (
          <section
            key={pillar.id}
            id={pillar.id}
            className="relative py-20 md:py-28"
            style={{ background: i % 2 ? '#0b0b0d' : '#080809' }}
            aria-labelledby={`${pillar.id}-heading`}
          >
            <div className="hairline absolute inset-x-0 top-0 h-px" aria-hidden />
            <div className="container-xl grid gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16">
              <div className="lg:sticky lg:top-32 lg:self-start">
                <p className="font-display text-6xl font-extrabold leading-none text-brand-600/80">0{i + 1}</p>
                <h2 id={`${pillar.id}-heading`} className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white">
                  {pillar.name}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-white/55">{pillar.tagline}</p>
              </div>

              <div className="grid gap-5">
                {core.map((s) => (
                  <CoreServiceCard key={s.id} service={s} />
                ))}
                {related.length > 0 && (
                  <div className={related.length > 1 ? 'grid gap-5 md:grid-cols-2' : 'grid gap-5'}>
                    {related.map((s) => (
                      <RelatedServiceCard key={s.id} service={s} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )
      })}

      {/* How we deliver */}
      <section id="implementation" className="section-padding relative" style={{ background: 'var(--hero-bg)' }}>
        <div className="container-xl grid gap-14 lg:grid-cols-2">
          <div>
            <span className="eyebrow">How we deliver</span>
            <h2 className="display-lg mt-5 text-white">Fixed scope, a clear plan, one accountable team</h2>
            <ul className="mt-8 space-y-4">
              {deliveryPrinciples.map((p) => (
                <li key={p} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600/20 text-brand-400">
                    <Check size={12} aria-hidden />
                  </span>
                  <span className="text-base text-white/70">{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <ProcessTimeline steps={implementationSteps} />
        </div>
      </section>

      {/* FAQ (visible; matches the FAQPage JSON-LD above) */}
      <section className="section-padding bg-[#080809]" aria-labelledby="solutions-faq-heading">
        <div className="container-xl max-w-3xl">
          <span className="eyebrow">FAQ</span>
          <h2 id="solutions-faq-heading" className="display-lg mb-10 mt-5 text-white">
            Frequently asked questions
          </h2>
          <div className="space-y-3">
            {solutionsFaqs.map(({ question, answer }) => (
              <details key={question} className="card-dark group px-6 py-5 open:ring-1 open:ring-brand-500/30">
                <summary className="flex cursor-pointer items-start justify-between gap-4 text-base font-semibold text-white [&::-webkit-details-marker]:hidden">
                  {question}
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-lg leading-none text-brand-400 ring-1 ring-white/10 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <ConversionBlock
        location="solutions"
        heading="Not sure which route fits?"
        intro="Tell us your current system, users and deadline. We will recommend the right Dynamics 365 products, the right specialists and an honest plan."
      />
    </>
  )
}
