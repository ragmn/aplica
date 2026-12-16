import type { Metadata, Viewport } from 'next'
import { Inter, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import { JsonLd } from '@/components/common/JsonLd'
import { TagManagerHead, TagManagerNoScript } from '@/components/analytics/TagManager'
import { AttributionCapture } from '@/components/analytics/AttributionCapture'
import { InteractionTracker } from '@/components/analytics/InteractionTracker'
import { organizationSchema } from '@/lib/schema'
import { SITE_URL, company } from '@/data/company'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
})

const SPLIT_PENDING_SCRIPT =
  "(function(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var d=document.documentElement;d.classList.add('split-pending');setTimeout(function(){d.classList.remove('split-pending')},3000)}catch(e){}})()"

const siteDescription =
  'Microsoft Dynamics 365 Business Central, Finance & Operations and CRM implementation partner for the UAE, Saudi Arabia, the wider GCC and India. ZATCA, UAE e-invoicing and GST ready.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Microsoft Dynamics 365 Partner in UAE, Saudi Arabia & India | Aplica',
    template: '%s | Aplica',
  },
  description: siteDescription,
  applicationName: company.brand,
  authors: [{ name: company.brand, url: SITE_URL }],
  creator: company.brand,
  publisher: company.brand,
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
  },
  openGraph: {
    type: 'website',
    locale: 'en_AE',
    alternateLocale: ['en_IN', 'en_SA'],
    siteName: company.brand,
    title: 'Microsoft Dynamics 365 Partner in UAE, Saudi Arabia & India | Aplica',
    description: siteDescription,
    images: [
      {
        url: '/images/og-default.jpg',
        width: 1200,
        height: 630,
        alt: 'Aplica Technologies: Microsoft Dynamics 365 partner for the UAE, Saudi Arabia, the GCC and India',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
  },
  // Keep the live site's Search Console token so GSC history carries over.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION ?? '0BAMK9ZV_CxqMDJndmbJF4P2BQ5QJGEoLo4T_6Ene7M',
    ...(process.env.BING_SITE_VERIFICATION
      ? { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } }
      : {}),
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#080809', // matches the dark header and page
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <head>
        {/* Consent defaults + dataLayer must run before any tag loads. */}
        <TagManagerHead />
        {/* Hides block headings before first paint so the GSAP character reveal
            (components/common/HeadingReveal.tsx) doesn't flash. Skipped with
            reduced motion; the timeout un-hides them if JS never runs. */}
        <script dangerouslySetInnerHTML={{ __html: SPLIT_PENDING_SCRIPT }} />
        <JsonLd data={organizationSchema()} />
      </head>
      <body>
        <TagManagerNoScript />
        <AttributionCapture />
        <InteractionTracker />
        {children}
      </body>
    </html>
  )
}
