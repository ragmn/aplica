import type { CmsCta } from '@/lib/cms/types'
import { CtaButton } from '../CtaButton'
import type { CampaignContext } from '../context'

interface Props {
  id: string
  title?: string
  intro?: string
  primaryCta?: CmsCta
  secondaryCta?: CmsCta
  ctx: CampaignContext
}

export function CtaBanner({ id, title, intro, primaryCta, secondaryCta, ctx }: Props) {
  const primary = primaryCta ?? { label: 'Book a free consultation', action: 'form' as const }
  return (
    <section id={`lp-cta-${id}`} data-section="cta-banner" className="py-14 md:py-20">
      <div className="container-xl">
        <div
          className="palette-fixed rounded-island px-6 py-12 text-center md:px-16 md:py-16"
          style={{
            background: 'radial-gradient(ellipse 80% 90% at 50% 0%, rgba(225,29,42,0.35), transparent 70%), #101013',
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)',
          }}
        >
          {title && <h2 className="mx-auto max-w-3xl font-display text-display-sm font-extrabold text-white md:text-display-md">{title}</h2>}
          {intro && <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300 md:text-lg">{intro}</p>}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <CtaButton cta={primary} ctx={ctx} location="section" />
            {secondaryCta && <CtaButton cta={secondaryCta} ctx={ctx} location="section" variant="ghost-dark" />}
          </div>
        </div>
      </div>
    </section>
  )
}
