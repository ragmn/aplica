import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { offices, whatsappLink, type OfficeId } from '@/data/company'
import { PRIMARY_CTA, RESOURCES_HREF, RESPONSE_PROMISE, SECONDARY_CTA_LABEL } from '@/data/navigation'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'
import { GeoWhatsAppLink } from '@/components/common/GeoWhatsAppLink'

/**
 * End-of-page conversion block (marketing/content-strategy.md §3–4).
 * Primary CTA + WhatsApp + the response-time promise, with an optional
 * tertiary lead-magnet link. Server component, no client JS.
 */
interface ConversionBlockProps {
  /** Analytics prefix, e.g. 'solutions' → data-cta="solutions_final_primary" */
  location: string
  heading?: string
  intro?: string
  /** Defaults to /contact#form */
  primaryHref?: string
  /** WhatsApp desk. Omit to follow the visitor's location (Middle East -> Dubai, else Bengaluru). */
  office?: OfficeId
  /** Show "Not ready yet? Get the free cost guide" */
  showResources?: boolean
  /** Kept for API compatibility; the block is always the dark red panel. */
  tone?: 'light' | 'tint'
}

const whatsappMessage = 'Hi Aplica, I would like to discuss a Dynamics 365 project.'

export function ConversionBlock({
  location,
  heading = 'Planning a Dynamics 365 project?',
  intro = 'Talk to a senior consultant about scope, timeline and budget. No obligation.',
  primaryHref = PRIMARY_CTA.href,
  office,
  showResources = true,
}: ConversionBlockProps) {
  return (
    <section
      className="section-padding bg-[#080809]"
      aria-labelledby={`${location}-cta-heading`}
      data-cta-location={`${location}_final`}
    >
      <div className="container-xl">
        <div
          className="relative overflow-hidden rounded-[2rem] px-6 py-16 text-center ring-1 ring-white/[0.08] md:px-16 md:py-20"
          style={{
            background:
              'radial-gradient(ellipse 80% 90% at 50% 120%, rgba(225,29,42,0.45), transparent 60%), linear-gradient(180deg, #111114, #0b0b0d)',
          }}
        >
          <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative mx-auto max-w-3xl">
            <h2 id={`${location}-cta-heading`} className="display-lg text-white">
              {heading}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/60">{intro}</p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href={primaryHref} className="btn-primary px-8 py-4" data-cta={`${location}_final_primary`}>
                {PRIMARY_CTA.label}
                <ArrowRight size={15} aria-hidden />
              </Link>
              {office ? (
                <a
                  href={whatsappLink(offices[office], whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                className="btn-ghost-dark px-8 py-4"
                data-cta={`${location}_final_whatsapp`}
              >
                <WhatsAppIcon size={15} />
                {SECONDARY_CTA_LABEL}
              </a>
              ) : (
                <GeoWhatsAppLink text={whatsappMessage}
                className="btn-ghost-dark px-8 py-4"
                data-cta={`${location}_final_whatsapp`}
              >
                <WhatsAppIcon size={15} />
                {SECONDARY_CTA_LABEL}
              </GeoWhatsAppLink>
              )}
            </div>

            <p className="mt-5 text-xs text-white/40">{RESPONSE_PROMISE}</p>

            {showResources && (
              <p className="mt-6 text-sm text-white/50">
                Not ready to talk yet?{' '}
                <Link
                  href={RESOURCES_HREF}
                  className="font-semibold text-brand-400 hover:text-brand-300"
                  data-cta={`${location}_final_resources`}
                >
                  Get the free cost guide
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
