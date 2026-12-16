import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Dark inner-page hero: black canvas, red glow, faint grid. Server component.
 * Used by /solutions, /about and /contact.
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  children,
  align = 'left',
  className,
}: {
  eyebrow: string
  title: ReactNode
  intro?: ReactNode
  children?: ReactNode
  align?: 'left' | 'center'
  className?: string
}) {
  return (
    <section
      className={cn('relative overflow-hidden pt-20 pb-16 md:pt-28 md:pb-20', className)}
      style={{ background: 'var(--hero-bg)' }}
    >
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div
        className={cn('container-xl relative', align === 'center' && 'mx-auto max-w-3xl text-center')}
      >
        <span className="eyebrow">{eyebrow}</span>
        <h1 className={cn('display-xl mt-6 text-slate-900', align === 'left' && 'max-w-4xl')}>{title}</h1>
        {intro && (
          <p
            className={cn(
              'mt-6 text-lg leading-relaxed text-slate-500 md:text-xl',
              align === 'left' ? 'max-w-2xl' : 'mx-auto max-w-2xl',
            )}
          >
            {intro}
          </p>
        )}
        {children}
      </div>
      <div className="hairline absolute inset-x-0 bottom-0 h-px" aria-hidden />
    </section>
  )
}
