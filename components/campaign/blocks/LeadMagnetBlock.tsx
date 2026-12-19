import Image from 'next/image'
import { Download } from 'lucide-react'
import type { CmsLeadMagnet } from '@/lib/cms/types'
import { FORM_ANCHOR, cfImage, type CampaignContext } from '../context'
import { SectionShell } from './SectionShell'

interface Props {
  id: string
  tone?: 'light' | 'alt'
  title?: string
  intro?: string
  ctaLabel?: string
  leadMagnet?: CmsLeadMagnet
  ctx: CampaignContext
}

/**
 * Promotes the page's gated asset. The download itself is delivered by the site
 * after the lead form is submitted (the form sends `assetId`); no file URL here.
 */
export function LeadMagnetBlock({ id, tone, title, intro, ctaLabel, leadMagnet, ctx }: Props) {
  if (!leadMagnet && !title) return null
  return (
    <SectionShell id={id} blockType="lead-magnet" tone={tone}>
      <div className="surface-card grid items-center gap-8 p-8 md:grid-cols-[auto_1fr] md:p-12">
        {leadMagnet?.coverImage ? (
          <Image
            src={cfImage(leadMagnet.coverImage.url, 480)}
            alt={leadMagnet.coverImage.alt}
            width={leadMagnet.coverImage.width ?? 240}
            height={leadMagnet.coverImage.height ?? 320}
            unoptimized
            loading="lazy"
            className="h-48 w-auto rounded-xl object-contain shadow-card md:h-56"
          />
        ) : (
          <span className="sector-icon-bg !h-16 !w-16 text-brand-400">
            <Download size={28} aria-hidden />
          </span>
        )}
        <div>
          <p className="eyebrow">Free resource</p>
          <h2 className="mt-2 font-display text-display-sm font-extrabold text-slate-900">
            {title ?? leadMagnet?.title}
          </h2>
          {(intro ?? leadMagnet?.description) && (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">{intro ?? leadMagnet?.description}</p>
          )}
          <a
            href={ctx.hasForm ? `#${FORM_ANCHOR}` : '/contact'}
            className="btn-primary mt-6"
            data-cta="lp_lead_magnet"
            data-cta-location="section"
          >
            <Download size={16} aria-hidden />
            {ctaLabel ?? 'Get the free guide'}
          </a>
        </div>
      </div>
    </SectionShell>
  )
}
