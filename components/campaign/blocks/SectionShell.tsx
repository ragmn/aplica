import { cn } from '@/lib/utils'

interface SectionShellProps {
  id: string
  /** analytics: block type, read by view_section observers */
  blockType: string
  tone?: 'light' | 'alt' | 'dark'
  eyebrow?: string
  title?: string
  intro?: string
  className?: string
  children: React.ReactNode
}

/** Shared section wrapper: consistent spacing, heading and tone for every LP block. */
export function SectionShell({ id, blockType, tone = 'light', eyebrow, title, intro, className, children }: SectionShellProps) {
  const dark = tone === 'dark'
  return (
    <section
      id={`lp-${blockType}-${id}`}
      data-section={blockType}
      className={cn(
        'py-14 md:py-20',
        tone === 'alt' && 'section-alt',
        dark && 'section-dark',
        className
      )}
    >
      <div className="container-xl">
        {(eyebrow || title || intro) && (
          <div className="mb-10 max-w-3xl">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            {title && (
              // Template string, not cn(): tailwind-merge treats text-display-sm as a colour and drops it.
              <h2
                className={`mt-3 font-display text-display-sm font-extrabold md:text-display-md ${dark ? 'text-white' : 'text-slate-900'}`}
              >
                {title}
              </h2>
            )}
            {intro && <p className={cn('mt-4 text-base leading-relaxed md:text-lg', dark ? 'text-slate-300' : 'text-slate-600')}>{intro}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  )
}
