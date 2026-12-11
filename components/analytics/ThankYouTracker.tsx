'use client'

import { useEffect } from 'react'
import { clearUserDataForEC, setUserDataForEC, track } from '@/lib/analytics'
import { LEAD_STASH_KEY, type LeadStash } from '@/lib/leads/client'

/**
 * Fires the conversion on the thank-you page, exactly once per lead id:
 *  1. pushes user_data (Enhanced Conversions) from the stash written by submitLead
 *  2. pushes generate_lead (or newsletter_signup for the newsletter)
 *  3. clears the stash
 * Without a matching stash (refresh, shared link, direct visit) nothing fires,
 * so conversions cannot be inflated by reloading the page.
 */
export function ThankYouTracker({ leadId }: { leadId?: string }) {
  useEffect(() => {
    if (!leadId) return
    const guardKey = `apl_conv_${leadId}`
    try {
      if (window.sessionStorage.getItem(guardKey)) return
      const raw = window.sessionStorage.getItem(LEAD_STASH_KEY)
      if (!raw) return
      const stash = JSON.parse(raw) as LeadStash
      if (stash.leadId !== leadId) return

      window.sessionStorage.setItem(guardKey, '1')
      window.sessionStorage.removeItem(LEAD_STASH_KEY)

      if (stash.formType === 'newsletter') {
        track('newsletter_signup', { lead_id: leadId, form_type: 'newsletter' })
        return
      }

      setUserDataForEC(stash.userData)
      track('generate_lead', {
        form_type: stash.formType,
        lead_id: leadId,
        campaign_id: stash.campaignId,
        variant_id: stash.variantId,
        lead_magnet: stash.assetId,
        product_interest: stash.productInterest,
        market: stash.market,
        value: stash.value,
        currency: 'USD',
      })
      clearUserDataForEC()
    } catch {
      /* storage blocked or bad JSON: skip */
    }
  }, [leadId])

  return null
}
