import type { Office } from '@/data/company'
import type { CmsCta } from '@/lib/cms/types'
import { cn } from '@/lib/utils'
import { resolveCta, type CampaignContext } from './context'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

interface CtaButtonProps {
  cta: CmsCta
  ctx: CampaignContext
  /** analytics: hero | section | sticky | header | inline | footer */
  location: string
  variant?: 'primary' | 'ghost' | 'ghost-dark'
  office?: Office
  className?: string
}

/**
 * Plain anchor CTA (works without JS). `data-cta` / `data-cta-location` are read by
 * the global InteractionTracker to emit `cta_click` (and click_call / click_whatsapp).
 */
export function CtaButton({ cta, ctx, location, variant = 'primary', office, className }: CtaButtonProps) {
  const r = resolveCta(cta, ctx, office)
  const cls = variant === 'primary' ? 'btn-primary' : variant === 'ghost' ? 'btn-ghost' : 'btn-ghost-dark'
  return (
    <a
      href={r.href}
      className={cn(cls, className)}
      data-cta={`lp_${r.kind}`}
      data-cta-location={location}
      {...(r.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {cta.action === 'whatsapp' && <WhatsAppIcon size={16} color={variant === 'primary' ? 'currentColor' : undefined} />}
      {cta.label}
    </a>
  )
}
