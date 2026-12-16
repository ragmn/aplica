'use client'

import { useEffect, useLayoutEffect } from 'react'
import { usePathname } from 'next/navigation'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

/**
 * Character-by-character fade-and-slide reveal for section headings.
 *
 * Targets every block heading on the dark site (page h1s, section h2s, the
 * footer CTA h2). Long-form article bodies (.prose-aplica) are left alone, and
 * any heading can opt out with data-split="off".
 *
 * Progressive enhancement:
 * - A tiny inline script in app/layout.tsx adds `split-pending` to <html>
 *   before first paint when motion is allowed, which hides the target
 *   headings (globals.css) so they don't flash before animating.
 * - No JS or reduced motion: the class is never added and headings render
 *   normally.
 * - Each split is reverted when its animation finishes, so the finished
 *   heading is the original markup again (gradient text, selection, React).
 */
export const HEADING_SELECTOR =
  '.theme-dark main h1, .theme-dark main h2, .theme-dark footer h2'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export function HeadingReveal() {
  const pathname = usePathname()

  // Client-side navigation: hide the new page's headings before it paints.
  useIsoLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    document.documentElement.classList.add('split-pending')
  }, [pathname])

  useEffect(() => {
    const root = document.documentElement
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.remove('split-pending')
      return
    }

    let cancelled = false
    const ctx = gsap.context(() => {})

    // Split only after web fonts load, so characters are measured correctly.
    document.fonts.ready.then(() => {
      if (cancelled) return
      const headings = Array.from(document.querySelectorAll<HTMLElement>(HEADING_SELECTOR)).filter(
        (el) => el.dataset.split !== 'off' && !el.closest('.prose-aplica'),
      )

      ctx.add(() => {
        headings.forEach((heading) => {
          const split = SplitText.create(heading, {
            type: 'words,chars',
            wordsClass: 'split-word',
            charsClass: 'split-char',
          })
          const chars = split.chars
          gsap.set(chars, { opacity: 0, yPercent: 70 })
          gsap.set(heading, { visibility: 'visible' })

          gsap.to(chars, {
            opacity: 1,
            yPercent: 0,
            duration: 0.7,
            ease: 'power3.out',
            // Long headings finish in about the same time as short ones.
            stagger: { amount: Math.min(0.7, chars.length * 0.022) },
            scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
            onComplete: () => {
              split.revert()
              gsap.set(heading, { clearProps: 'visibility' })
            },
          })
        })
      })

      root.classList.remove('split-pending')
      ScrollTrigger.refresh()
    })

    return () => {
      cancelled = true
      ctx.revert()
    }
  }, [pathname])

  return null
}
