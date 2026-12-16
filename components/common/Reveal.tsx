import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Fade-and-rise on scroll into view, as progressive enhancement: content is
 * fully visible in the server HTML and only hidden-then-revealed once
 * RevealObserver (components/common/RevealObserver.tsx) has run and the
 * visitor allows motion. Server component; do not wrap the LCP element.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = 'div',
}: {
  children: ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'li' | 'article'
}) {
  return (
    <Tag className={cn('reveal', className)} style={{ '--reveal-delay': `${delay}s` } as CSSProperties}>
      {children}
    </Tag>
  )
}
