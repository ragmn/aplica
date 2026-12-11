import { ProcessStep } from '@/types'
import { cn } from '@/lib/utils'

/**
 * Vertical process timeline. `tone="dark"` (default) for dark backgrounds,
 * `tone="light"` for white/tinted backgrounds. Server-compatible: no GSAP,
 * content is visible on first paint. Usable from server or client components.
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
      {/* Vertical line */}
      <div className="absolute left-6 top-0 hidden h-full w-px bg-gradient-to-b from-brand-500/60 via-violet-500/40 to-transparent md:block" />

      <ol className="space-y-10">
        {steps.map((step) => (
          <li key={step.number} className="relative flex gap-6 md:items-start">
            {/* Step number */}
            <div
              className={cn(
                'relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brand-500/30 text-sm font-bold',
                light ? 'bg-white text-brand-600' : 'bg-slate-950 text-brand-400'
              )}
            >
              {step.number}
            </div>

            {/* Content */}
            <div className="flex-1 pt-2">
              <h3 className={cn('mb-1 text-lg font-semibold', light ? 'text-slate-900' : 'text-white')}>{step.title}</h3>
              <p className={cn('text-sm leading-relaxed', light ? 'text-slate-500' : 'text-slate-400')}>
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
