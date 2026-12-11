'use client'

import { useEffect } from 'react'
import { track } from '@/lib/analytics'
import type { CampaignPageTypeParam } from '@/lib/cms/types'

export interface CampaignPageContextParams {
  page_type: 'lp'
  /** Contentful pageType: landing_page | webinar_event | resource_download | offer_assessment */
  lp_type: CampaignPageTypeParam
  campaign_id: string
  variant_id: string
  market: string
  product: string
  lp_slug: string
  hubspot_campaign_id?: string
}

/**
 * Pushes the LP context to the dataLayer on mount (covers client-side navigation).
 * The page also inlines the same values *before* GTM loads (see LpDataLayerScript)
 * so the GA4 page_view carries them.
 */
export function CampaignAnalytics({ params }: { params: CampaignPageContextParams }) {
  useEffect(() => {
    track('page_context', { ...params })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.campaign_id, params.variant_id])
  return null
}

/** Inline, synchronous dataLayer push (no event) so values exist for the first page_view. */
export function LpDataLayerScript({ params }: { params: CampaignPageContextParams }) {
  const json = JSON.stringify(params).replace(/</g, '\\u003c')
  return (
    <script
      dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];window.dataLayer.push(${json});` }}
    />
  )
}
