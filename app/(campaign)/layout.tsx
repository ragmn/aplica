import { CampaignFooter } from '@/components/campaign/CampaignFooter'

/**
 * Campaign landing-page chrome (route group, so URLs stay /lp/<slug>).
 * No site navigation: the regional header (logo → home, phone, WhatsApp, CTA) is
 * rendered by each LP because it depends on the page's market; this layout adds
 * the slim legal footer. `.theme-dark` gives LPs the same black + red palette as
 * the main site; `.theme-campaign` opts them out of the heading animation so
 * headlines are visible immediately (LCP). The root layout owns <html>/<body>, fonts and analytics.
 */
export default function CampaignLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-dark theme-campaign flex min-h-screen flex-col">
      <div className="flex-1">{children}</div>
      <CampaignFooter />
    </div>
  )
}
