import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { BackToTopBar } from '@/components/common/BackToTopBar'
import { CursorFollower } from '@/components/common/CursorFollower'
import { RevealObserver } from '@/components/common/RevealObserver'
import { HeadingReveal } from '@/components/common/HeadingReveal'
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider'

/**
 * Main-site chrome (route group, URLs unchanged). Campaign landing pages live in
 * app/(campaign) with their own minimal chrome; the root layout owns <html>,
 * <body>, fonts, Organization JSON-LD and the analytics/consent layer.
 *
 * `.theme-dark` switches every token in globals.css to the black + red palette
 * for the whole main site. Campaign pages use it too, without the animations.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScrollProvider>
      <div className="theme-dark min-h-screen">
        <Header />
        <main>{children}</main>
        <BackToTopBar />
        <Footer />
        <CursorFollower />
        <RevealObserver />
        <HeadingReveal />
      </div>
    </SmoothScrollProvider>
  )
}
