import Image from 'next/image'
import Link from 'next/link'
import { MessageCircle, Phone } from 'lucide-react'
import { company, whatsappLink, type Office } from '@/data/company'
import { FORM_ANCHOR } from './context'

interface CampaignHeaderProps {
  office: Office
  whatsappText: string
  hasForm: boolean
  ctaLabel?: string
}

/** Minimal LP header: logo (to home), regional phone + WhatsApp, one CTA. No site navigation. */
export function CampaignHeader({ office, whatsappText, hasForm, ctaLabel = 'Get a call back' }: CampaignHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur" style={{ boxShadow: 'inset 0 -1px 0 rgba(15,23,42,0.08)' }}>
      <div className="container-xl flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center" aria-label={`${company.brand} homepage`} data-cta="lp_logo" data-cta-location="header">
          <Image
            src={company.logoPath}
            alt={company.brand}
            width={1486}
            height={567}
            priority
            style={{ height: '1.75rem', width: 'auto' }}
          />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={`tel:${office.phoneE164}`}
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-slate-700 hover:text-cta"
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
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
            data-cta="lp_whatsapp"
            data-cta-location="header"
            aria-label="Chat on WhatsApp"
          >
            <MessageCircle size={16} aria-hidden />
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
