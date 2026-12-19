import Image from 'next/image'
import Link from 'next/link'
import { Phone } from 'lucide-react'
import { company, whatsappLink, type Office } from '@/data/company'
import { FORM_ANCHOR } from './context'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

interface CampaignHeaderProps {
  office: Office
  whatsappText: string
  hasForm: boolean
  ctaLabel?: string
}

/** Minimal LP header: logo (to home), regional phone + WhatsApp, one CTA. No site navigation.
 *  Black bar matches the main site header the logo is designed for. */
export function CampaignHeader({ office, whatsappText, hasForm, ctaLabel = 'Get a call back' }: CampaignHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#080809]/95 backdrop-blur-xl" style={{ boxShadow: 'inset 0 -1px 0 rgba(255,255,255,0.08)' }}>
      <div className="container-xl flex h-[4.5rem] items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center" aria-label={`${company.brand} homepage`} data-cta="lp_logo" data-cta-location="header">
          <Image
            src={company.logoPath}
            alt={company.brand}
            width={1486}
            height={567}
            priority
            style={{ height: '2.5rem', width: 'auto' }}
          />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={`tel:${office.phoneE164}`}
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white/80 transition-colors hover:text-white"
            data-cta="lp_call"
            data-cta-location="header"
            aria-label={`Call ${office.phoneDisplay}`}
          >
            <Phone size={16} aria-hidden />
            <span className="hidden md:inline">{office.phoneDisplay}</span>
          </a>
          <a
            href={whatsappLink(office, whatsappText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            data-cta="lp_whatsapp"
            data-cta-location="header"
            aria-label="Chat on WhatsApp"
          >
            <WhatsAppIcon size={16} />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
          {hasForm && (
            <a href={`#${FORM_ANCHOR}`} className="btn-primary hidden !px-5 !py-2.5 md:inline-flex" data-cta="lp_form" data-cta-location="header">
              {ctaLabel}
            </a>
          )}
        </div>
      </div>
    </header>
  )
}
