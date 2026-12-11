'use client'

import { useEffect } from 'react'

/**
 * Lightweight replacement for the old Lenis + GSAP smooth scroller.
 *
 * Native scrolling is kept everywhere (better INP, accessibility and touch
 * behaviour). The only enhancement is smooth scrolling for same-page anchor
 * links such as "#contact", skipped when the visitor prefers reduced motion.
 * `scroll-padding-top` in globals.css keeps targets clear of the sticky header.
 */

/** Kept for backwards compatibility; Lenis is no longer used. */
export function getLenis(): null {
  return null
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

      const anchor = (event.target as Element | null)?.closest?.('a[href^="#"]')
      if (!(anchor instanceof HTMLAnchorElement)) return

      const id = decodeURIComponent(anchor.getAttribute('href')?.slice(1) ?? '')
      if (!id) return
      const target = document.getElementById(id)
      if (!target) return

      event.preventDefault()
      target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' })
      if (window.location.hash !== `#${id}`) {
        window.history.pushState(window.history.state, '', `#${id}`)
      }
    }

    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return <>{children}</>
}
