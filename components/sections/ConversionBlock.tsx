import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { offices, whatsappLink, type OfficeId } from '@/data/company'
import { PRIMARY_CTA, RESOURCES_HREF, RESPONSE_PROMISE, SECONDARY_CTA_LABEL } from '@/data/navigation'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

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
  /** WhatsApp desk (default: GCC) */
  office?: OfficeId
  /** Show "Not ready yet? Get the free cost guide" */
  showResources?: boolean
  tone?: 'light' | 'tint'
}

const whatsappMessage = 'Hi Aplica, I would like to discuss a Dynamics 365 project.'

export function ConversionBlock({
  location,
  heading = 'Planning a Dynamics 365 project?',
  intro = 'Talk to a senior consultant about scope, timeline and budget. No obligation.',
  primaryHref = PRIMARY_CTA.href,
  office = 'uae',
  showResources = true,
  tone = 'tint',
}: ConversionBlockProps) {
  return (
    <section
      className="section-padding"
      style={{ background: tone === 'tint' ? '#f8faff' : '#ffffff' }}
      aria-labelledby={`${location}-cta-heading`}
      data-cta-location={`${location}_final`}
    >
      <div className="container-xl max-w-3xl text-center">
        <h2
          id={`${location}-cta-heading`}
          className="font-display font-extrabold text-slate-900"
          style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', lineHeight: 1.1, letterSpacing: '-0.025em' }}
        >
          {heading}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-500">{intro}</p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href={primaryHref} className="btn-primary" data-cta={`${location}_final_primary`}>
            {PRIMARY_CTA.label}
            <ArrowRight size={14} aria-hidden />
          </Link>
          <a
            href={whatsappLink(offices[office], whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost"
            data-cta={`${location}_final_whatsapp`}
          >
            <WhatsAppIcon size={15} />
            {SECONDARY_CTA_LABEL}
          </a>
        </div>

        <p className="mt-4 text-xs text-slate-400">{RESPONSE_PROMISE}</p>

        {showResources && (
          <p className="mt-6 text-sm text-slate-500">
            Not ready to talk yet?{' '}
            <Link
              href={RESOURCES_HREF}
              className="font-semibold text-blue-600 hover:underline"
              data-cta={`${location}_final_resources`}
            >
              Get the free cost guide
            </Link>
          </p>
        )}
      </div>
    </section>
  )
}
