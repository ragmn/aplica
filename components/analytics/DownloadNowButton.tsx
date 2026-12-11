'use client'

import { useEffect } from 'react'
import { Download } from 'lucide-react'
import { track } from '@/lib/analytics'

/**
 * "Download now" for the thank-you page. Auto-starts the download once per
 * lead (sessionStorage guard) and tracks lead_magnet_download.
 */
export function DownloadNowButton({
  href,
  assetId,
  fileName,
  leadId,
  label = 'Download now',
}: {
  href: string
  assetId: string
  fileName: string
  leadId?: string
  label?: string
}) {
  useEffect(() => {
    const key = `apl_dl_${leadId ?? href}`
    try {
      if (window.sessionStorage.getItem(key)) return
    } catch {
      return
    }
    const t = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(key, '1')
      } catch {
        /* ignore */
      }
      track('lead_magnet_download', { asset_id: assetId, file_name: fileName, lead_id: leadId, trigger: 'auto' })
      window.location.assign(href)
    }, 800)
    return () => window.clearTimeout(t)
  }, [href, assetId, fileName, leadId])

  return (
    <a
      href={href}
      onClick={() =>
        track('lead_magnet_download', { asset_id: assetId, file_name: fileName, lead_id: leadId, trigger: 'click' })
      }
      className="inline-flex items-center gap-2 rounded-lg bg-cta px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cta/25 transition-all hover:bg-cta-dark"
    >
      <Download size={16} aria-hidden />
      {label}
    </a>
  )
}
