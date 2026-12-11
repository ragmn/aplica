import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { BackToTopBar } from '@/components/common/BackToTopBar'
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider'

/**
 * Main-site chrome (route group, URLs unchanged). Campaign landing pages live in
 * app/(campaign) with their own minimal chrome; the root layout owns <html>,
 * <body>, fonts, Organization JSON-LD and the analytics/consent layer.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScrollProvider>
      <Header />
      <main>{children}</main>
      <BackToTopBar />
      <Footer />
    </SmoothScrollProvider>
  )
}
