import { whatsappLink, type Office } from '@/data/company'
import type { CampaignMarket, CmsCta } from '@/lib/cms/types'
import type { Currency } from '@/lib/cms/markets'

/** Page-level context every campaign block may need. Built once in the LP route. */
export interface CampaignContext {
  slug: string
  campaignId: string
  variantId: string
  markets: CampaignMarket[]
  product?: string
  office: Office
  multiRegion: boolean
  currency: Currency
  meetingsUrl: string
  /** Default WhatsApp prefill (always tagged with the campaign id). */
  whatsappText: string
  hasForm: boolean
}

/** id of the lead form anchor; every "form" CTA scrolls here. */
export const FORM_ANCHOR = 'lp-form'

/** HubSpot Meetings link → legacy Calendly link → contact page. https only. */
export function resolveMeetingsUrl(fromConfig?: string): string {
  for (const u of [fromConfig, process.env.NEXT_PUBLIC_MEETINGS_URL, process.env.NEXT_PUBLIC_CALENDLY_URL]) {
    if (u && /^https:\/\//.test(u)) return u
  }
  return '/contact'
}

export function campaignWhatsappText(campaignId: string, custom?: string): string {
  const base = custom?.trim() || 'Hello Aplica, I would like to speak to a Dynamics 365 consultant.'
  return `${base} (Ref: ${campaignId})`
}

export interface ResolvedCta {
  href: string
  external: boolean
  /** analytics: short id of the destination type */
  kind: CmsCta['action']
}

export function resolveCta(cta: CmsCta, ctx: CampaignContext, office: Office = ctx.office): ResolvedCta {
  switch (cta.action) {
    case 'meeting':
      return { href: ctx.meetingsUrl, external: ctx.meetingsUrl.startsWith('http'), kind: 'meeting' }
    case 'whatsapp':
      return { href: whatsappLink(office, ctx.whatsappText), external: true, kind: 'whatsapp' }
    case 'call':
      return { href: `tel:${office.phoneE164}`, external: false, kind: 'call' }
    case 'url': {
      const u = cta.url ?? '/'
      const safe = (u.startsWith('/') && !u.startsWith('//')) || /^https:\/\//.test(u) ? u : '/'
      return { href: safe, external: safe.startsWith('http'), kind: 'url' }
    }
    case 'form':
    default:
      return ctx.hasForm
        ? { href: `#${FORM_ANCHOR}`, external: false, kind: 'form' }
        : { href: ctx.meetingsUrl, external: ctx.meetingsUrl.startsWith('http'), kind: 'meeting' }
  }
}

/** Contentful Images API: resize + modern format (only for images.ctfassets.net). */
export function cfImage(url: string, width: number, quality = 75): string {
  try {
    const u = new URL(url)
    if (u.hostname !== 'images.ctfassets.net') return url
    u.searchParams.set('w', String(width))
    u.searchParams.set('q', String(quality))
    u.searchParams.set('fm', 'webp')
    return u.toString()
  } catch {
    return url
  }
}
