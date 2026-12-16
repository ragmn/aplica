import { ProcessStep } from '@/types'
import { cn } from '@/lib/utils'

/**
 * Vertical process timeline with a red spine. `tone` is kept for API
 * compatibility: 'dark' is for fixed-dark bands, 'light' follows the theme
 * tokens (light on campaign pages, dark on the main site). Server-compatible.
 */
export function ProcessTimeline({
  steps,
  className,
  tone = 'dark',
}: {
  steps: ProcessStep[]
  className?: string
  tone?: 'dark' | 'light'
}) {
  const light = tone === 'light'
  return (
    <div className={cn('relative', className)}>
      <div className="absolute left-6 top-0 hidden h-full w-px bg-gradient-to-b from-brand-500/70 via-brand-500/25 to-transparent md:block" />

      <ol className="space-y-10">
        {steps.map((step) => (
          <li key={step.number} className="group relative flex gap-6 md:items-start">
            <div
              className={cn(
                'relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-1 ring-brand-500/40 transition-colors group-hover:bg-brand-600 group-hover:text-white',
                light ? 'bg-surface text-brand-500' : 'bg-night-950 text-brand-400',
              )}
            >
              {step.number}
            </div>
            <div className="flex-1 pt-2">
              <h3 className={cn('mb-1 text-lg font-semibold', light ? 'text-slate-900' : 'text-white')}>{step.title}</h3>
              <p className={cn('text-sm leading-relaxed', light ? 'text-slate-500' : 'text-white/55')}>
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
