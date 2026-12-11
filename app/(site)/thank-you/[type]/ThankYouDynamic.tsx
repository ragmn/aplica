'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { leadMagnets } from '@/data/content'
import { ThankYouTracker } from '@/components/analytics/ThankYouTracker'
import { DownloadNowButton } from '@/components/analytics/DownloadNowButton'

/**
 * The request-specific part of the (statically generated) thank-you page.
 * Reads ?lid= (lead id, for the one-time conversion) and ?dl= (signed download
 * token) in the browser, so the page itself needs no server rendering.
 *
 * The token is only DECODED here to show the asset title and an expiry hint.
 * The signature and expiry are verified server-side by /api/download/[token]
 * before any file is served.
 */

function one(v: string | null): string | undefined {
  return v && v.length <= 1000 ? v : undefined
}

function decodeTokenPayload(token: string): { assetId: string; expiresAt: number } | null {
  try {
    const [payload, signature, extra] = token.split('.')
    if (!payload || !signature || extra !== undefined) return null
    const b64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4)
    const data = JSON.parse(atob(padded)) as { a?: unknown; e?: unknown }
    if (typeof data.a !== 'string' || typeof data.e !== 'number') return null
    return { assetId: data.a, expiresAt: data.e }
  } catch {
    return null
  }
}

export function ThankYouDynamic({ kind }: { kind: 'contact' | 'download' | 'newsletter' | 'campaign' }) {
  const sp = useSearchParams()
  const leadId = one(sp.get('lid'))
  const dl = one(sp.get('dl'))
  // Captured once on mount (render must stay pure).
  const [now] = useState(() => Date.now())

  let download: { href: string; assetId: string; title: string; fileName: string } | null = null
  // Any form type may carry a signed download (lead magnets, and campaign pages with an Offer).
  if (dl) {
    const decoded = decodeTokenPayload(dl)
    const asset = decoded ? leadMagnets.find((a) => a.id === decoded.assetId) : undefined
    if (decoded && asset && decoded.expiresAt * 1000 > now) {
      download = {
        href: `/api/download/${encodeURIComponent(dl)}`,
        assetId: asset.id,
        title: asset.title,
        fileName: asset.fileName,
      }
    }
  }

  return (
    <>
      <ThankYouTracker leadId={leadId} />

      {download ? (
        <div className="mt-8 flex flex-col items-center gap-3">
          <p className="text-sm font-medium text-slate-700">{download.title}</p>
          <DownloadNowButton
            href={download.href}
            assetId={download.assetId}
            fileName={download.fileName}
            leadId={leadId}
          />
        </div>
      ) : null}

      {kind === 'download' && !download ? (
        <p className="mt-8 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This download link is no longer valid. Please request the guide again from our{' '}
          <Link href="/insights#resources" className="font-semibold underline">
            free guides
          </Link>{' '}
          or contact us and we will send it to you.
        </p>
      ) : null}
    </>
  )
}
