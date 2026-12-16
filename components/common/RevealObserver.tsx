'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Drives `.reveal` elements (components/common/Reveal.tsx). Adds `reveal-ready`
 * to <html> only when motion is allowed, so without JS or with reduced motion
 * everything stays visible. Re-scans on every client-side navigation.
 */
export function RevealObserver() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) return

    const root = document.documentElement
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -60px 0px' },
    )

    document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => observer.observe(el))
    root.classList.add('reveal-ready')

    return () => observer.disconnect()
  }, [pathname])

  return null
}
