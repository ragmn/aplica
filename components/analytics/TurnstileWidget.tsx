'use client'

import { useEffect, useRef, useState } from 'react'
import Script from 'next/script'

/**
 * Cloudflare Turnstile (explicit rendering, so it works after client-side
 * navigation). Renders nothing unless NEXT_PUBLIC_TURNSTILE_SITE_KEY is set.
 * Pass the token to submitLead({ turnstileToken }). Change `resetKey` to get a
 * fresh token after a failed submission.
 */

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string
  reset: (id?: string) => void
  remove: (id: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

export const turnstileConfigured = Boolean(SITE_KEY)

export function TurnstileWidget({
  onToken,
  theme = 'auto',
  resetKey = 0,
  className,
}: {
  onToken: (token: string | null) => void
  theme?: 'light' | 'dark' | 'auto'
  resetKey?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)
  const onTokenRef = useRef(onToken)
  const [ready, setReady] = useState(() => typeof window !== 'undefined' && Boolean(window.turnstile))

  useEffect(() => {
    onTokenRef.current = onToken
  }, [onToken])

  useEffect(() => {
    if (!SITE_KEY || !ready || !ref.current || !window.turnstile || widgetId.current) return
    widgetId.current = window.turnstile.render(ref.current, {
      sitekey: SITE_KEY,
      theme,
      size: 'flexible',
      callback: (token: string) => onTokenRef.current(token),
      'expired-callback': () => onTokenRef.current(null),
      'error-callback': () => onTokenRef.current(null),
    })
    return () => {
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current)
      widgetId.current = null
    }
  }, [ready, theme])

  useEffect(() => {
    if (resetKey && widgetId.current && window.turnstile) {
      onTokenRef.current(null)
      window.turnstile.reset(widgetId.current)
    }
  }, [resetKey])

  if (!SITE_KEY) return null

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
      />
      <div ref={ref} className={className} />
    </>
  )
}
