import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { coreServices, relatedServices, deliveryPrinciples } from '@/data/services'
import { caseStudies } from '@/data/caseStudies'
import { implementationSteps } from '@/data/content'
import { primaryOffice, whatsappLink } from '@/data/company'
import { PRIMARY_CTA, SECONDARY_CTA_LABEL } from '@/data/navigation'
import { ProcessTimeline } from '@/components/common/ProcessTimeline'
import { JsonLd } from '@/components/common/JsonLd'
import { ServiceIcon } from '@/components/sections/ServiceIcon'
import { ConversionBlock } from '@/components/sections/ConversionBlock'
import { serviceSchema, faqSchema, breadcrumbSchema, homepageFaqs } from '@/lib/schema'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

export const metadata: Metadata = {
  title: 'Dynamics 365 Services – Business Central, F&O, CRM and Support',
  description:
    'Dynamics 365 Business Central, Finance & Operations and CRM implementation, NAV/GP/AX upgrades, e-invoicing and support for the UAE, Saudi Arabia, the GCC and India.',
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

/** Hidden extra anchors so legacy links (#smb, #supply-chain, …) keep working. */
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

      {/* Hero */}
      <section
        className="relative overflow-hidden pt-20 pb-16"
        style={{ background: 'linear-gradient(145deg, #f0f7ff 0%, #fafcff 55%, #f5f0ff 100%)' }}
      >
        <div className="container-xl relative">
          <span className="eyebrow">Services</span>
          <h1
            className="mt-5 max-w-3xl font-display font-extrabold text-slate-900"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 3.5rem)', lineHeight: 1.05, letterSpacing: '-0.03em' }}
          >
            Dynamics 365 services for the GCC and India
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-500">
            New implementations, upgrades, compliance and long-term support, from one team in Dubai
            and Bengaluru. Pick where you are starting from.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={PRIMARY_CTA.href} className="btn-primary" data-cta="solutions_hero_primary">
              {PRIMARY_CTA.label}
              <ArrowRight size={14} aria-hidden />
            </Link>
            <a
              href={whatsappLink(primaryOffice, whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
              data-cta="solutions_hero_whatsapp"
            >
              <WhatsAppIcon size={15} />
              {SECONDARY_CTA_LABEL}
            </a>
          </div>
          <ul className="mt-10 flex flex-wrap gap-2" aria-label="Jump to a service">
            {coreServices.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:border-blue-300 hover:text-blue-700"
                >
                  {s.name.replace('Dynamics 365 ', '')}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Core services */}
      <section className="section-padding bg-white" aria-label="Core services">
        <div className="container-xl grid gap-6 md:grid-cols-2">
          {coreServices.map((service) => {
            const proof = service.caseStudySlugs
              .map((slug) => caseStudies.find((c) => c.slug === slug))
              .find(Boolean)
            const key = service.id.replace(/-/g, '_')
            return (
              <article
                key={service.id}
                id={service.id}
                className="flex flex-col rounded-3xl p-7"
                style={{ background: '#f8faff', boxShadow: 'inset 0 0 0 1px rgba(0,108,247,0.10)' }}
              >
                <AliasAnchors ids={service.aliases} />
                <div className="flex items-center gap-4">
                  <ServiceIcon name={service.icon} />
                  <h2 className="font-display text-xl font-bold text-slate-900">{service.name}</h2>
                </div>
                <p className="mt-4 text-base leading-relaxed text-slate-600">{service.oneLiner}</p>
                <p className="mt-2 text-sm text-slate-500">
                  <span className="font-semibold text-slate-700">For: </span>
                  {service.forWho}
                </p>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {service.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <Check size={15} className="mt-0.5 shrink-0 text-cta" aria-hidden />
                      <span className="text-sm text-slate-600">{b}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link href={PRIMARY_CTA.href} className="btn-primary" data-cta={`solutions_${key}_primary`}>
                    {PRIMARY_CTA.label}
                    <ArrowRight size={14} aria-hidden />
                  </Link>
                  {proof && (
                    <Link
                      href={`/case-studies/${proof.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
                      data-cta={`solutions_${key}_case_study`}
                    >
                      Case study: {proof.client}
                      <ArrowRight size={13} aria-hidden />
                    </Link>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* How we deliver */}
      <section id="implementation" className="section-padding section-alt">
        <div className="container-xl grid gap-12 lg:grid-cols-2">
          <div>
            <span className="eyebrow">How we deliver</span>
            <h2
              className="mt-4 font-display font-extrabold text-slate-900"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', lineHeight: 1.1, letterSpacing: '-0.025em' }}
            >
              Fixed scope, a clear plan, one accountable team
            </h2>
            <ul className="mt-6 space-y-3">
              {deliveryPrinciples.map((p) => (
                <li key={p} className="flex items-start gap-2.5">
                  <Check size={15} className="mt-0.5 shrink-0 text-cta" aria-hidden />
                  <span className="text-sm text-slate-600">{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <ProcessTimeline steps={implementationSteps} tone="light" />
        </div>
      </section>

      {/* Related capabilities */}
      <section className="section-padding bg-white" aria-labelledby="related-heading">
        <div className="container-xl">
          <h2 id="related-heading" className="font-display text-2xl font-bold text-slate-900">
            Also part of your Dynamics 365 project
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {relatedServices.map((r) => (
              <div
                key={r.id}
                id={r.id}
                className="flex gap-4 rounded-2xl p-5"
                style={{ background: '#f8faff', boxShadow: 'inset 0 0 0 1px rgba(0,108,247,0.10)' }}
              >
                <AliasAnchors ids={r.aliases} />
                <ServiceIcon name={r.icon} />
                <div>
                  <h3 className="text-base font-bold text-slate-900">{r.name}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">{r.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ (visible; matches the FAQPage JSON-LD above) */}
      <section className="section-padding section-alt" aria-labelledby="solutions-faq-heading">
        <div className="container-xl max-w-3xl">
          <h2
            id="solutions-faq-heading"
            className="mb-8 font-display font-extrabold text-slate-900"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.25rem)', lineHeight: 1.1, letterSpacing: '-0.025em' }}
          >
            Frequently asked questions
          </h2>
          <div className="divide-y divide-slate-200">
            {solutionsFaqs.map(({ question, answer }) => (
              <details key={question} className="group py-5">
                <summary className="flex cursor-pointer items-start justify-between gap-4 text-base font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                  {question}
                  <span className="mt-0.5 shrink-0 text-lg leading-none text-blue-500 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-500">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <ConversionBlock
        location="solutions"
        heading="Not sure which route fits?"
        intro="Tell us your current system, users and deadline. We will recommend Business Central or Finance & Operations and an honest plan."
        tone="light"
      />
    </>
  )
}
