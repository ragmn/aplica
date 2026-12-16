import { ArrowRight } from 'lucide-react'
import { credentials, primaryOffice, stats, whatsappLink } from '@/data/company'
import { PRIMARY_CTA, SECONDARY_CTA_LABEL } from '@/data/navigation'
import { EcosystemGraphic } from './EcosystemGraphic'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

/**
 * Homepage hero. Server component: the headline, subhead and CTAs are visible
 * on first paint so they can be the LCP element (no entrance animation on them).
 * One headline, a subhead of 25 words or fewer, primary CTA + WhatsApp, and the
 * four confirmed stats from data/company.ts as proof.
 */

const heroStats = [
  { value: `${stats.yearsExperience}+`, label: 'Years on Microsoft Dynamics' },
  { value: stats.projectsDelivered, label: 'Projects delivered' },
  { value: stats.consultants, label: 'In-house consultants' },
  { value: stats.clientRetention, label: 'Client retention' },
]

const badge = [
  credentials.solutionsPartnerVerified ? 'Microsoft Solutions Partner' : null,
  credentials.cspPartner ? 'Microsoft Cloud Solution Provider' : null,
  credentials.aiCloudPartner ? 'AI Cloud Partner' : null,
]
  .filter(Boolean)
  .slice(0, 2)
  .join(' · ')

const whatsappMessage = 'Hi Aplica, I would like to discuss a Dynamics 365 project.'

export function HeroSection() {
  return (
    <section
      className="relative overflow-hidden"
      style={{ background: 'var(--hero-bg)' }}
      aria-labelledby="hero-heading"
    >
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute -right-40 top-10 h-[36rem] w-[36rem] rounded-full opacity-60 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(225,29,42,0.35) 0%, transparent 65%)' }}
        aria-hidden
      />

      <div className="container-xl relative pt-14 pb-14 md:pt-20 lg:pt-24 lg:pb-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div className="flex flex-col items-start">
            {badge && (
              <p className="inline-flex items-center gap-2.5 rounded-full bg-white/[0.04] px-4 py-1.5 text-xs font-semibold text-white/75 ring-1 ring-white/10">
                <span className="relative flex h-2 w-2" aria-hidden>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
                </span>
                {badge}
              </p>
            )}

            <h1 id="hero-heading" className="display-xl mt-7 text-white">
              Dynamics 365, implemented <span className="gradient-text-red">end to end</span> across the GCC
              and India
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/60 md:text-xl">
              Business Central, Finance &amp; Operations, CRM, payroll and e-invoicing, scoped by senior
              consultants and delivered by our own team in Dubai and Bengaluru.
            </p>

            <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <a href="#contact" className="btn-primary px-8 py-4 text-[0.9375rem]" data-cta="hero_primary">
                {PRIMARY_CTA.label}
                <ArrowRight size={16} aria-hidden />
              </a>
              <a
                href={whatsappLink(primaryOffice, whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost-dark px-8 py-4 text-[0.9375rem]"
                data-cta="hero_whatsapp"
              >
                <WhatsAppIcon size={16} />
                {SECONDARY_CTA_LABEL}
              </a>
            </div>
          </div>

          {/* Decorative illustration (desktop only) */}
          <div className="relative hidden items-center justify-center lg:flex">
            <EcosystemGraphic />
          </div>
        </div>

        {/* Proof: confirmed stats */}
        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-white/[0.07] ring-1 ring-white/[0.07] md:grid-cols-4">
          {heroStats.map((s) => (
            <div key={s.label} className="bg-[#0a0a0c] px-6 py-6 md:px-8">
              <dt className="text-xs font-medium uppercase tracking-wider text-white/45">{s.label}</dt>
              <dd className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white md:text-4xl">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
