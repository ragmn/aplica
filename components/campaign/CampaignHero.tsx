import Image from 'next/image'
import { Check } from 'lucide-react'
import type { CmsFormConfig, CmsHero } from '@/lib/cms/types'
import { CampaignForm } from './CampaignForm'
import { CtaButton } from './CtaButton'
import { FORM_ANCHOR, cfImage, type CampaignContext } from './context'

interface CampaignHeroProps {
  hero: CmsHero
  form?: CmsFormConfig
  assetId?: string
  ctx: CampaignContext
}

/**
 * LCP-first hero: server-rendered, no animation, headline visible immediately.
 * The lead form sits beside the copy (above the fold on desktop, directly below on mobile).
 */
export function CampaignHero({ hero, form, assetId, ctx }: CampaignHeroProps) {
  const showForm = Boolean(form && hero.showForm)

  return (
    <section
      className="relative overflow-hidden"
      style={{ background: 'var(--hero-bg)' }}
      aria-labelledby="lp-hero-heading"
    >
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="container-xl relative py-10 md:py-14 lg:py-20">
        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div className="flex flex-col items-start">
            {hero.eyebrow && <p className="eyebrow">{hero.eyebrow}</p>}
            <h1
              id="lp-hero-heading"
              className="mt-4 font-display text-[2rem] font-extrabold leading-[1.1] text-slate-900 sm:text-display-sm md:text-display-md lg:text-display-lg"
            >
              {hero.headline}
            </h1>
            {hero.subheadline && (
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">{hero.subheadline}</p>
            )}

            {hero.bullets.length > 0 && (
              <ul className="mt-6 space-y-3" role="list">
                {hero.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-3 text-sm text-slate-700 md:text-base">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cta/20 text-brand-400">
                      <Check size={13} strokeWidth={3} aria-hidden />
                    </span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}

            {(hero.primaryCta || hero.secondaryCta) && (
              <div className="mt-8 flex flex-wrap gap-3">
                {hero.primaryCta && (
                  <CtaButton
                    cta={hero.primaryCta}
                    ctx={ctx}
                    location="hero"
                    // When the form is right beside the copy on desktop, keep the button for mobile only.
                    className={showForm && hero.primaryCta.action === 'form' ? 'lg:hidden' : undefined}
                  />
                )}
                {hero.secondaryCta && <CtaButton cta={hero.secondaryCta} ctx={ctx} location="hero" variant="ghost" />}
              </div>
            )}

            {hero.trustLine && <p className="mt-6 text-xs font-medium text-slate-500">{hero.trustLine}</p>}
          </div>

          {showForm && form ? (
            <div id={FORM_ANCHOR} className="surface-card w-full p-6 md:p-8">
              <h2 className="font-display text-xl font-bold text-slate-900">
                {form.title ?? 'Talk to a Dynamics 365 consultant'}
              </h2>
              {form.subtitle && <p className="mt-1.5 text-sm text-slate-600">{form.subtitle}</p>}
              <CampaignForm
                config={form}
                campaignId={ctx.campaignId}
                variantId={ctx.variantId}
                assetId={assetId}
                location="hero"
                className="mt-5"
              />
            </div>
          ) : hero.image ? (
            <div className="relative w-full overflow-hidden rounded-3xl shadow-card">
              <Image
                src={cfImage(hero.image.url, 1200)}
                alt={hero.image.alt}
                width={hero.image.width ?? 1200}
                height={hero.image.height ?? 800}
                priority
                unoptimized
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="h-auto w-full object-cover"
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
