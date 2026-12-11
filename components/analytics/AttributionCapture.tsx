'use client'

import { Suspense, useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { captureAttribution } from '@/lib/attribution'

function AttributionCaptureInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const search = searchParams?.toString() ?? ''

  useEffect(() => {
    captureAttribution()
  }, [pathname, search])

  return null
}

/**
 * Mount once in the root layout (inside <body>). Writes the apl_ft / apl_lt /
 * apl_sess first-party cookies on every route change. useSearchParams is
 * wrapped in Suspense so static pages are not de-opted to client rendering.
 */
export function AttributionCapture() {
  return (
    <Suspense fallback={null}>
      <AttributionCaptureInner />
    </Suspense>
  )
}
