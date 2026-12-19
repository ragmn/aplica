'use client'

import { useEffect, useState } from 'react'
import { Phone } from 'lucide-react'
import { FORM_ANCHOR } from './context'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

interface StickyCtaBarProps {
  formLabel: string
  hasForm: boolean
  meetingsUrl: string
  whatsappHref: string
  telHref: string
}

/**
 * Mobile-only bottom bar: form (or booking) / WhatsApp / call. Hidden while the
 * lead form is on screen so it never covers the submit button.
 */
export function StickyCtaBar({ formLabel, hasForm, meetingsUrl, whatsappHref, telHref }: StickyCtaBarProps) {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const el = document.getElementById(FORM_ANCHOR)
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setHidden(e.isIntersecting), { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const primaryHref = hasForm ? `#${FORM_ANCHOR}` : meetingsUrl
  const external = !hasForm && meetingsUrl.startsWith('http')

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0b0b0d]/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 md:hidden ${hidden ? 'translate-y-full' : 'translate-y-0'}`}
      aria-hidden={hidden}
    >
      <div className="flex items-center gap-2">
        <a
          href={primaryHref}
          className="btn-primary flex-1 !px-4 !py-3"
          data-cta={hasForm ? 'lp_form' : 'lp_meeting'}
          data-cta-location="sticky"
          tabIndex={hidden ? -1 : undefined}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {formLabel}
        </a>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white"
          aria-label="Chat on WhatsApp"
          data-cta="lp_whatsapp"
          data-cta-location="sticky"
          tabIndex={hidden ? -1 : undefined}
        >
          <WhatsAppIcon size={20} color="currentColor" />
        </a>
        <a
          href={telHref}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-inset ring-white/15"
          aria-label="Call us"
          data-cta="lp_call"
          data-cta-location="sticky"
          tabIndex={hidden ? -1 : undefined}
        >
          <Phone size={18} aria-hidden />
        </a>
      </div>
    </div>
  )
}
