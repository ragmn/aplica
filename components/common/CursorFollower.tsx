'use client'

import { useEffect, useRef } from 'react'

/**
 * Pointer follower (red dot + trailing ring) and card spotlight.
 *
 * - Desktop only: skipped for coarse pointers (touch) and when the visitor
 *   prefers reduced motion. The native cursor stays visible, so forms, text
 *   selection and accessibility are unaffected.
 * - The ring grows over links/buttons ([data-cursor="hover"] opts in other
 *   elements) and becomes a caret over text inputs.
 * - Elements with the `.spotlight` class get --mx / --my set on pointermove so
 *   their CSS radial glow tracks the pointer (see globals.css).
 */
const INTERACTIVE = 'a, button, summary, [role="button"], [data-cursor="hover"], label[for], select'
const TEXT_INPUT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]), textarea'

export function CursorFollower() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

    // Spotlight works for everyone with a fine pointer, motion or not (no movement).
    const onSpotlight = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.('.spotlight') as HTMLElement | null
      if (!card) return
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - r.left}px`)
      card.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    if (fine.matches) document.addEventListener('pointermove', onSpotlight, { passive: true })

    if (!fine.matches || reduced.matches) {
      return () => document.removeEventListener('pointermove', onSpotlight)
    }

    const root = rootRef.current
    const dot = dotRef.current
    const ring = ringRef.current
    if (!root || !dot || !ring) return

    let x = -100
    let y = -100
    let rx = x
    let ry = y
    let raf = 0

    const tick = () => {
      rx += (x - rx) * 0.18
      ry += (y - ry) * 0.18
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
      if (Math.abs(x - rx) > 0.1 || Math.abs(y - ry) > 0.1) {
        raf = requestAnimationFrame(tick)
      } else {
        raf = 0
      }
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x = e.clientX
      y = e.clientY
      root.classList.add('cursor-visible')
      const target = e.target as Element | null
      root.classList.toggle('cursor-text', !!target?.closest?.(TEXT_INPUT))
      root.classList.toggle('cursor-hover', !target?.closest?.(TEXT_INPUT) && !!target?.closest?.(INTERACTIVE))
      kick()
    }
    const onLeave = () => root.classList.remove('cursor-visible')
    const onDown = () => root.classList.add('cursor-down')
    const onUp = () => root.classList.remove('cursor-down')

    document.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('pointerup', onUp)

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('pointermove', onSpotlight)
      document.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerup', onUp)
    }
  }, [])

  return (
    <div ref={rootRef} aria-hidden>
      <div ref={ringRef} className="cursor-ring" />
      <div ref={dotRef} className="cursor-dot" />
    </div>
  )
}
