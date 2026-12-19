import { Check } from 'lucide-react'
import type { PricingPackage } from '@/lib/cms/types'
import type { Currency } from '@/lib/cms/markets'
import { cn } from '@/lib/utils'
import { FORM_ANCHOR, type CampaignContext } from '../context'
import { SectionShell } from './SectionShell'

interface Props {
  id: string
  tone?: 'light' | 'alt'
  title?: string
  intro?: string
  packages: PricingPackage[]
  footnote?: string
  ctx: CampaignContext
}

function formatPrice(amount: number, currency: Currency) {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

/** Packages with optional "from" prices in the page market's currency (AED/SAR/INR, else USD). */
export function PricingPackages({ id, tone, title, intro, packages, footnote, ctx }: Props) {
  return (
    <SectionShell id={id} blockType="pricing" tone={tone} title={title} intro={intro}>
      <div className={cn('grid gap-6', packages.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2')}>
        {packages.map((p) => {
          const cur: Currency = p.priceFrom?.[ctx.currency] ? ctx.currency : 'USD'
          const amount = p.priceFrom?.[cur]
          return (
            <div
              key={p.name}
              className={cn('surface-card flex flex-col p-7', p.highlighted && 'ring-2 ring-cta')}
            >
              <h3 className="font-display text-lg font-bold text-slate-900">{p.name}</h3>
              {p.summary && <p className="mt-2 text-sm text-slate-600">{p.summary}</p>}
              <p className="mt-5 font-display text-2xl font-extrabold text-slate-900">
                {amount ? (
                  <>
                    <span className="mr-1 text-sm font-semibold text-slate-500">from</span>
                    {formatPrice(amount, cur)}
                  </>
                ) : (
                  <span className="text-lg">Fixed-price quote after scoping</span>
                )}
              </p>
              {p.priceNote && <p className="mt-1 text-xs text-slate-500">{p.priceNote}</p>}
              {p.features.length > 0 && (
                <ul className="mt-5 space-y-2.5" role="list">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check size={16} className="mt-0.5 shrink-0 text-brand-400" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-auto pt-7">
                <a
                  href={ctx.hasForm ? `#${FORM_ANCHOR}` : ctx.meetingsUrl}
                  className={cn(p.highlighted ? 'btn-primary' : 'btn-ghost', 'w-full')}
                  data-cta="lp_pricing"
                  data-cta-location="section"
                >
                  {p.ctaLabel ?? 'Get a fixed-price proposal'}
                </a>
              </div>
            </div>
          )
        })}
      </div>
      {footnote && <p className="mt-6 text-xs text-slate-500">{footnote}</p>}
    </SectionShell>
  )
}
