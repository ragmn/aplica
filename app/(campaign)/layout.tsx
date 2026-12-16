import { CampaignFooter } from '@/components/campaign/CampaignFooter'

/**
 * Campaign landing-page chrome (route group, so URLs stay /lp/<slug>).
 * No site navigation: the regional header (logo → home, phone, WhatsApp, CTA) is
 * rendered by each LP because it depends on the page's market; this layout adds
 * the slim legal footer. The root layout owns <html>/<body>, fonts and analytics.
 */
export default function CampaignLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <div className="flex-1">{children}</div>
      <CampaignFooter />
    </div>
  )
}
