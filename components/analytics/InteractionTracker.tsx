'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { useReportWebVitals } from 'next/web-vitals'
import { track } from '@/lib/analytics'

type ReportWebVitalsCallback = Parameters<typeof useReportWebVitals>[0]

/** Stable callback reference so metrics are not reported twice. */
const reportWebVitals: ReportWebVitalsCallback = (metric) => {
  track('web_vitals', {
    metric_name: metric.name,
    metric_id: metric.id,
    // CLS is a unitless fraction; scale it so it survives integer rounding.
    metric_value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
    metric_rating: (metric as { rating?: string }).rating,
    metric_navigation_type: (metric as { navigationType?: string }).navigationType,
  })
}

function ctaLocation(el: Element): string {
  const explicit = el.closest('[data-cta-location]')?.getAttribute('data-cta-location')
  if (explicit) return explicit
  if (el.closest('header')) return 'header'
  if (el.closest('footer')) return 'footer'
  if (el.closest('nav')) return 'nav'
  const section = el.closest('section[id]')
  if (section?.id) return section.id
  if (el.closest('section')) return 'section'
  return 'body'
}

function phoneRegion(href: string): string {
  const digits = href.replace(/[^\d+]/g, '')
  if (digits.startsWith('+971')) return 'ae'
  if (digits.startsWith('+966')) return 'sa'
  if (digits.startsWith('+974')) return 'qa'
  if (digits.startsWith('+968')) return 'om'
  if (digits.startsWith('+965')) return 'kw'
  if (digits.startsWith('+973')) return 'bh'
  if (digits.startsWith('+91')) return 'in'
  return 'other'
}

function text(el: Element): string {
  return (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)
}

function isHubSpotOrigin(origin: string): boolean {
  try {
    const host = new URL(origin).hostname
    return host === 'hubspot.com' || host.endsWith('.hubspot.com')
  } catch {
    return false
  }
}

/**
 * Mount once in the root layout. One delegated click listener for CTAs,
 * tel:/WhatsApp/mailto links, booking-widget postMessage listeners, scroll
 * depth and Core Web Vitals. All events go to the dataLayer via track().
 */
export function InteractionTracker() {
  const pathname = usePathname()

  useReportWebVitals(reportWebVitals)

  // Clicks
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const target = e.target as Element | null
      if (!target || typeof target.closest !== 'function') return

      const cta = target.closest('[data-cta]')
      const link = target.closest('a[href]') as HTMLAnchorElement | null
      const href = link?.getAttribute('href') ?? ''

      if (cta) {
        track('cta_click', {
          cta_id: cta.getAttribute('data-cta') || undefined,
          cta_text: text(cta),
          cta_location: ctaLocation(cta),
          cta_destination:
            cta.getAttribute('data-cta-destination') ??
            (cta as HTMLAnchorElement).getAttribute?.('href') ??
            (href || undefined),
        })
      }

      if (!link) return
      const location = ctaLocation(link)
      const lower = href.toLowerCase()

      if (lower.startsWith('tel:')) {
        track('click_call', { phone_region: phoneRegion(href), cta_location: location })
      } else if (lower.includes('wa.me') || lower.includes('api.whatsapp.com')) {
        const number = href.match(/wa\.me\/(\d+)/)?.[1] ?? href.match(/phone=(\d+)/)?.[1]
        track('click_whatsapp', {
          cta_location: location,
          phone_region: number ? phoneRegion(`+${number}`) : undefined,
        })
      } else if (lower.startsWith('mailto:')) {
        const alias = href.slice(7).split('?')[0].split('@')[0]
        track('click_email', { email_alias: alias, cta_location: location })
      }
    }

    document.addEventListener('click', onClick, { capture: true })
    return () => document.removeEventListener('click', onClick, { capture: true })
  }, [])

  // Booking widgets (HubSpot Meetings embed; Calendly kept for the transition)
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      const data = e.data as unknown
      if (!data || typeof data !== 'object') return
      const d = data as Record<string, unknown>
      if (isHubSpotOrigin(e.origin) && d.meetingBookSucceeded) {
        track('book_meeting', { meeting_tool: 'hubspot' })
      } else if (e.origin === 'https://calendly.com' && d.event === 'calendly.event_scheduled') {
        track('book_meeting', { meeting_tool: 'calendly' })
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // Scroll depth, once per threshold per page
  useEffect(() => {
    const thresholds = [25, 50, 75, 90]
    const fired = new Set<number>()
    let ticking = false

    function measure() {
      ticking = false
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - window.innerHeight
      if (scrollable <= 0) return
      const percent = (window.scrollY / scrollable) * 100
      for (const t of thresholds) {
        if (percent >= t && !fired.has(t)) {
          fired.add(t)
          track('scroll_depth', { percent_scrolled: t })
        }
      }
    }
    function onScroll() {
      if (ticking) return
      ticking = true
      window.requestAnimationFrame(measure)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  return null
}
