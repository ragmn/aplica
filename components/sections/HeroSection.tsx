import { ArrowRight, CheckCircle } from 'lucide-react'
import { primaryOffice, stats, whatsappLink } from '@/data/company'
import { PRIMARY_CTA, SECONDARY_CTA_LABEL } from '@/data/navigation'
import { EcosystemGraphic } from './EcosystemGraphic'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

/**
 * Homepage hero (section 1 of 5). Server component, no animation library: the
 * headline, subhead and CTAs are visible on first paint so they can be the LCP
 * element. One headline, a subhead of 25 words or fewer, primary CTA + WhatsApp,
 * three proof chips from data/company.ts.
 */

const proofChips = [
  `${stats.yearsExperience}+ years on Microsoft Dynamics`,
  `${stats.projectsDelivered} projects delivered`,
  `${stats.consultants} Dynamics consultants`,
]

const whatsappMessage = 'Hi Aplica, I would like to discuss a Dynamics 365 project.'

export function HeroSection() {
  return (
    <section
      className="relative overflow-hidden"
      style={{ background: 'linear-gradient(145deg, #f0f7ff 0%, #fafcff 55%, #f5f0ff 100%)' }}
      aria-labelledby="hero-heading"
    >
      <div className="container-xl relative pt-10 pb-16 md:pt-14 md:pb-20 lg:pt-16 lg:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr]">
          <div className="flex flex-col items-start">
            <p className="eyebrow">Microsoft Dynamics 365 partner · UAE · Saudi Arabia · India</p>

            <h1
              id="hero-heading"
              className="mt-5 font-display font-extrabold text-slate-900"
              style={{
                fontSize: 'clamp(2.25rem, 5vw, 3.75rem)',
                lineHeight: 1.06,
                letterSpacing: '-0.03em',
              }}
            >
              Dynamics 365 ERP implementation{' '}
              <span className="gradient-text-dark">for the GCC and India</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
              Business Central, Finance &amp; Operations and CRM, implemented and supported by one
              team in Dubai and Bengaluru, with e-invoicing and tax compliance built in.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <a href="#contact" className="btn-primary" data-cta="hero_primary">
                {PRIMARY_CTA.label}
                <ArrowRight size={15} aria-hidden />
              </a>
              <a
                href={whatsappLink(primaryOffice, whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
                data-cta="hero_whatsapp"
              >
                <WhatsAppIcon size={15} />
                {SECONDARY_CTA_LABEL}
              </a>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5" aria-label="Why clients choose Aplica">
              {proofChips.map((chip) => (
                <li key={chip} className="flex items-center gap-2">
                  <CheckCircle size={15} className="shrink-0 text-cta" aria-hidden />
                  <span className="text-sm font-medium text-slate-600">{chip}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Decorative illustration (desktop only) */}
          <div className="relative hidden items-center justify-center lg:flex">
            <EcosystemGraphic />
          </div>
        </div>
      </div>
    </section>
  )
}
