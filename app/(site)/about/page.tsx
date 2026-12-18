import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import { JsonLd } from '@/components/common/JsonLd'
import { ConversionBlock } from '@/components/sections/ConversionBlock'
import { breadcrumbSchema } from '@/lib/schema'
import { offices, markets, stats, credentials, whatsappLink, mapsLink, technologyPartners, type OfficeId } from '@/data/company'
import { PRIMARY_CTA, SECONDARY_CTA_LABEL } from '@/data/navigation'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'
import { PageHero } from '@/components/sections/PageHero'
import { differentiators } from '@/data/services'
import { GeoWhatsAppLink } from '@/components/common/GeoWhatsAppLink'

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

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'Home', href: '/' }, { name: 'About', href: '/about' }])} />

      {/* Hero + stats */}
      <PageHero
        eyebrow="About Aplica"
        title={
          <>
            Microsoft ERP specialists <span className="gradient-text-red">since {stats.foundedYear}</span>
          </>
        }
        intro="Aplica Technologies implements and supports Microsoft Dynamics 365 for growing businesses and enterprises across the UAE, Saudi Arabia, the wider GCC and India, with our own team in Dubai and Bengaluru."
      >
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link href={PRIMARY_CTA.href} className="btn-primary px-8 py-4" data-cta="about_hero_primary">
            {PRIMARY_CTA.label}
            <ArrowRight size={15} aria-hidden />
          </Link>
          <GeoWhatsAppLink
            className="btn-ghost-dark px-8 py-4"
            data-cta="about_hero_whatsapp"
          >
            <WhatsAppIcon size={15} />
            {SECONDARY_CTA_LABEL}
          </GeoWhatsAppLink>
        </div>

        <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-white/[0.07] ring-1 ring-white/[0.07] sm:grid-cols-4">
          {headlineStats.map((s) => (
            <div key={s.label} className="bg-[#0a0a0c] p-6">
              <dt className="text-xs font-medium uppercase tracking-wider text-white/45">{s.label}</dt>
              <dd className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white md:text-4xl">{s.val}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      {/* Journey */}
      <section id="journey" className="section-padding bg-[#080809]">
        <div className="container-xl">
          <span className="eyebrow">Our journey</span>
          <h2 className="display-lg mt-5 mb-12 text-slate-900">
            {stats.yearsExperience}+ years of Microsoft ERP delivery
          </h2>
          <ol className="relative space-y-7 border-l border-brand-600/40 pl-7 md:ml-2">
            {milestones.map((m) => (
              <li key={m.year} className="relative">
                <span
                  className="absolute -left-[35px] top-1 h-3.5 w-3.5 rounded-full border-2 border-cta bg-[#080809] shadow-[0_0_12px_rgba(225,29,42,0.8)]"
                  aria-hidden
                />
                <p className="font-display text-lg font-extrabold text-brand-500">{m.year}</p>
                <p className="mt-0.5 text-base text-slate-600">{m.event}</p>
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
              {[...differentiators, ...values].map((v) => (
                <div
                  key={v.title}
                  className="card-dark spotlight p-6"
                >
                  <h3 className="mb-1.5 font-display text-base font-bold text-slate-900">{v.title}</h3>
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
      <section id="offices" className="section-padding bg-[#080809]">
        <div className="container-xl">
          <span className="eyebrow">Our offices</span>
          <h2 className="display-lg mt-5 mb-12 text-slate-900">
            Local teams in Dubai and Bengaluru
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Object.values(offices).map((o) => (
              <div
                key={o.id}
                className="card-dark spotlight overflow-hidden p-7"
              >
                <iframe
                  src={o.mapEmbedUrl}
                  title={`Map of the Aplica ${o.locality} office`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="-mx-7 -mt-7 mb-6 block h-56 w-[calc(100%+3.5rem)] max-w-none border-0"
                />
                <p className="mb-3 text-2xl" aria-hidden>{flags[o.id]}</p>
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-brand-500">{o.label}</p>
                <p className="mb-1 font-bold text-slate-900">{o.legalName}</p>
                <address className="mb-4 text-sm not-italic leading-relaxed text-slate-500">
                  {[o.street, o.locality, o.postalCode, o.countryName].filter(Boolean).join(', ')}
                </address>
                <div className="space-y-1">
                  <a href={`tel:${o.phoneE164}`} data-cta={`about_call_${o.id}`} className="block text-sm text-slate-600 transition-colors hover:text-white">
                    {o.phoneDisplay}
                  </a>
                  <a
                    href={whatsappLink(o)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cta={`about_whatsapp_${o.id}`}
                    className="block text-sm text-slate-600 transition-colors hover:text-white"
                  >
                    WhatsApp {o.whatsappDisplay}
                  </a>
                  <a href={`mailto:${o.email}`} data-cta={`about_email_${o.id}`} className="block text-sm text-slate-600 transition-colors hover:text-white">
                    {o.email}
                  </a>
                  <p className="pt-1 text-xs text-slate-400">{o.hours}</p>
                  <a
                    href={mapsLink(o)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cta={`about_directions_${o.id}`}
                    className="inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-brand-400 hover:text-brand-300"
                  >
                    Get directions <ArrowUpRight size={14} aria-hidden />
                  </a>
                </div>
              </div>
            ))}

            <div
              className="card-dark spotlight p-7"
            >
              <p className="mb-3 text-2xl" aria-hidden>🌍</p>
              <p className="mb-1 text-xs font-bold uppercase tracking-widest text-brand-500">Wider GCC</p>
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
          <h2 className="display-lg mt-5 text-slate-900">Built with the partners behind your stack</h2>
          <ul className="mx-auto mt-12 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {technologyPartners.map((p) => (
              <li
                key={p.name}
                className="card-dark spotlight flex flex-col items-center px-6 pb-7 pt-8 text-center"
              >
                <div className="flex h-16 w-full items-center justify-center">
                  <Image
                    src={p.logo}
                    alt={`${p.name} logo`}
                    width={180}
                    height={64}
                    unoptimized
                    className="max-h-12 w-auto max-w-[11rem] object-contain"
                  />
                </div>
                <p className="mt-6 text-base font-bold text-white">{p.name}</p>
                <p className="mt-1 text-sm leading-snug text-white/65">{p.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ConversionBlock
        location="about"
        heading="Planning a Dynamics 365 project in the GCC or India?"
      />
    </>
  )
}
