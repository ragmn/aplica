import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { JsonLd } from '@/components/common/JsonLd'
import { ConversionBlock } from '@/components/sections/ConversionBlock'
import { breadcrumbSchema } from '@/lib/schema'
import { offices, markets, stats, credentials, primaryOffice, whatsappLink, type OfficeId } from '@/data/company'
import { PRIMARY_CTA, SECONDARY_CTA_LABEL } from '@/data/navigation'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

export const metadata: Metadata = {
  title: 'About Us – Dynamics 365 Partner for the GCC and India',
  description: `Aplica Technologies is a Microsoft Dynamics 365 partner founded in ${stats.foundedYear}, with offices in Dubai and Bengaluru serving the UAE, Saudi Arabia, the wider GCC and India. ${stats.projectsDelivered} projects across ${stats.countriesServed} countries.`,
  alternates: { canonical: '/about' },
}

/** Timeline confirmed by the owner on 2026-12-11 (GCC and India operations only). */
const milestones = [
  { year: '2006', event: 'Founded with a focus on Microsoft ERP solutions' },
  { year: '2010', event: 'Became a Microsoft Dynamics NAV implementation partner' },
  { year: '2015', event: 'Achieved Microsoft Gold Partner status' },
  { year: '2018', event: 'Launched our E-Property 365 and E-Construct 365 industry modules' },
  { year: '2020', event: 'Became a Microsoft Cloud Solution Provider (CSP)' },
  { year: '2022', event: `Grew the Bengaluru delivery team to ${stats.consultants} certified resources` },
  { year: '2023', event: 'Became a Microsoft AI Cloud Partner' },
  { year: '2024', event: `Reached ${stats.projectsDelivered} implementations across ${stats.countriesServed} countries` },
]

const headlineStats = [
  { val: `${stats.yearsExperience}+`, label: 'Years on Microsoft ERP' },
  { val: stats.projectsDelivered, label: 'Projects delivered' },
  { val: stats.consultants, label: 'Consultants and developers' },
  { val: stats.clientRetention, label: 'Client retention' },
]

const values = [
  {
    title: 'Plain-language, fixed-scope proposals',
    body: 'We agree scope and price after a scoping workshop, so you know what you are buying and when you will get it.',
  },
  {
    title: 'Outcome-led delivery',
    body: 'We measure success the way you do: adoption, faster closes and better control, not just go-live.',
  },
  {
    title: 'Long-term partnership',
    body: `A ${stats.clientRetention} client retention rate: most clients stay with us for support and improvements for years after go-live.`,
  },
]

const capabilities = [
  ...(credentials.solutionsPartnerVerified ? [credentials.solutionsPartnerLabel] : []),
  ...(credentials.cspPartner ? ['Microsoft Cloud Solution Provider (CSP)'] : []),
  ...(credentials.aiCloudPartner ? ['Microsoft AI Cloud Partner'] : []),
  'UAE VAT, Corporate Tax and e-invoicing; KSA ZATCA Phase 2; India GST',
  'GCC payroll: WPS files and end-of-service gratuity',
  'Security practices aligned to ISO 27001',
]

const flags: Record<OfficeId, string> = { uae: '🇦🇪', india: '🇮🇳' }
const gccServedFromDubai = markets.filter((m) => m.code !== 'AE' && m.code !== 'IN')

const h2Style = { fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', lineHeight: 1.1, letterSpacing: '-0.025em' } as const

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'Home', href: '/' }, { name: 'About', href: '/about' }])} />

      {/* Hero + stats */}
      <section
        className="relative overflow-hidden pt-20 pb-16"
        style={{ background: 'linear-gradient(145deg, #f0f7ff 0%, #fafcff 55%, #f5f0ff 100%)' }}
      >
        <div className="container-xl relative">
          <div className="max-w-3xl">
            <span className="eyebrow">About Aplica</span>
            <h1
              className="mt-5 font-display font-extrabold text-slate-900"
              style={{ fontSize: 'clamp(2.25rem, 5vw, 3.5rem)', lineHeight: 1.05, letterSpacing: '-0.03em' }}
            >
              Microsoft ERP specialists since {stats.foundedYear}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-500">
              Aplica Technologies implements and supports Microsoft Dynamics 365 for growing
              businesses and enterprises across the UAE, Saudi Arabia, the wider GCC and India, from
              offices in Dubai and Bengaluru.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={PRIMARY_CTA.href} className="btn-primary" data-cta="about_hero_primary">
                {PRIMARY_CTA.label}
                <ArrowRight size={14} aria-hidden />
              </Link>
              <a
                href={whatsappLink(primaryOffice)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
                data-cta="about_hero_whatsapp"
              >
                <WhatsAppIcon size={15} />
                {SECONDARY_CTA_LABEL}
              </a>
            </div>
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {headlineStats.map((s) => (
              <div key={s.label} className="rounded-2xl bg-white p-5 text-center" style={{ boxShadow: 'inset 0 0 0 1px rgba(0,108,247,0.10)' }}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="block font-display text-3xl font-extrabold tracking-tight text-slate-900">{s.val}</span>
                  <span className="mt-1 block text-xs font-medium text-slate-500">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Journey */}
      <section id="journey" className="section-padding bg-white">
        <div className="container-xl">
          <span className="eyebrow">Our journey</span>
          <h2 className="mt-4 mb-10 font-display font-extrabold text-slate-900" style={h2Style}>
            {stats.yearsExperience}+ years of Microsoft ERP delivery
          </h2>
          <ol className="relative space-y-6 border-l border-blue-200 pl-6 md:ml-2">
            {milestones.map((m) => (
              <li key={m.year} className="relative">
                <span
                  className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-cta bg-white"
                  aria-hidden
                />
                <p className="text-sm font-bold text-blue-600">{m.year}</p>
                <p className="mt-0.5 text-sm text-slate-600">{m.event}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* How we work + credentials */}
      <section className="section-padding section-alt">
        <div className="container-xl grid gap-12 lg:grid-cols-2">
          <div>
            <span className="eyebrow">How we work</span>
            <div className="mt-6 space-y-4">
              {values.map((v) => (
                <div
                  key={v.title}
                  className="rounded-2xl bg-white p-5"
                  style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.06)' }}
                >
                  <h3 className="mb-1.5 text-sm font-bold text-slate-900">{v.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-500">{v.body}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <span className="eyebrow">Credentials and expertise</span>
            <ul className="mt-6 space-y-3">
              {capabilities.map((c) => (
                <li key={c} className="flex items-start gap-3">
                  <Check size={15} className="mt-0.5 shrink-0 text-cta" aria-hidden />
                  <span className="text-sm text-slate-600">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Offices */}
      <section id="offices" className="section-padding bg-white">
        <div className="container-xl">
          <span className="eyebrow">Our offices</span>
          <h2 className="mt-4 mb-10 font-display font-extrabold text-slate-900" style={h2Style}>
            Local teams in Dubai and Bengaluru
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Object.values(offices).map((o) => (
              <div
                key={o.id}
                className="rounded-2xl bg-white p-7"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 8px 24px rgba(0,0,0,0.07)' }}
              >
                <p className="mb-3 text-2xl" aria-hidden>{flags[o.id]}</p>
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-blue-600">{o.label}</p>
                <p className="mb-1 font-bold text-slate-900">{o.legalName}</p>
                <address className="mb-4 text-sm not-italic leading-relaxed text-slate-500">
                  {[o.street, o.locality, o.postalCode, o.countryName].filter(Boolean).join(', ')}
                </address>
                <div className="space-y-1">
                  <a href={`tel:${o.phoneE164}`} data-cta={`about_call_${o.id}`} className="block text-sm text-slate-600 transition-colors hover:text-blue-600">
                    {o.phoneDisplay}
                  </a>
                  <a
                    href={whatsappLink(o)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cta={`about_whatsapp_${o.id}`}
                    className="block text-sm text-slate-600 transition-colors hover:text-blue-600"
                  >
                    WhatsApp {o.whatsappDisplay}
                  </a>
                  <a href={`mailto:${o.email}`} data-cta={`about_email_${o.id}`} className="block text-sm text-slate-600 transition-colors hover:text-blue-600">
                    {o.email}
                  </a>
                  <p className="pt-1 text-xs text-slate-400">{o.hours}</p>
                </div>
              </div>
            ))}

            <div
              className="rounded-2xl bg-white p-7"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 8px 24px rgba(0,0,0,0.07)' }}
            >
              <p className="mb-3 text-2xl" aria-hidden>🌍</p>
              <p className="mb-1 text-xs font-bold uppercase tracking-widest text-blue-600">Wider GCC</p>
              <p className="mb-1 font-bold text-slate-900">Served from our Dubai office</p>
              <p className="text-sm leading-relaxed text-slate-500">
                {gccServedFromDubai.map((m) => m.name).join(', ')}. On-site workshops, go-live and
                hypercare, with remote delivery from Dubai and Bengaluru.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Partners */}
      <section id="partners" className="section-padding section-alt">
        <div className="container-xl text-center">
          <span className="eyebrow">Technology partners</span>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-4">
            {/* OWNER-CONFIRM: partner list (from the live site's partners page) and logo permissions */}
            {['Microsoft', 'Redington', 'Dynamics Mobile', 'ClearTax'].map((p) => (
              <li key={p} className="rounded-xl bg-white px-6 py-4" style={{ boxShadow: 'inset 0 0 0 1px rgba(0,108,247,0.10)' }}>
                <span className="text-sm font-semibold text-slate-600">{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ConversionBlock
        location="about"
        heading="Planning a Dynamics 365 project in the GCC or India?"
        tone="light"
      />
    </>
  )
}
