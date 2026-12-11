import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/data/company'

/**
 * Crawling is allowed only on the production deployment. Deploy previews,
 * branch deploys and local builds are blocked so they never compete with (or
 * leak into) the index.
 *
 * robots.txt is generated at BUILD time (no request-time APIs here), so only
 * build-time environment variables count. Indexable when any of:
 *   - CONTEXT === 'production'      (Netlify sets CONTEXT for every build:
 *                                    production | deploy-preview | branch-deploy | dev)
 *   - SITE_INDEXABLE === 'true'     (manual override for any other host)
 *   - VERCEL_ENV === 'production'   (kept so a Vercel fallback still works)
 * Always blocked when:
 *   - CONTEXT is a non-production Netlify context (previews, branch deploys), or
 *   - SITE_INDEXABLE === 'false'    (explicit off switch, e.g. on the Netlify
 *                                    production site before the DNS cutover,
 *                                    while it is only reachable at *.netlify.app).
 */
function isIndexable(): boolean {
  const netlifyContext = process.env.CONTEXT
  if (netlifyContext && netlifyContext !== 'production') return false
  if (process.env.SITE_INDEXABLE === 'false') return false
  return (
    netlifyContext === 'production' ||
    process.env.SITE_INDEXABLE === 'true' ||
    process.env.VERCEL_ENV === 'production'
  )
}

export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) {
    return {
      rules: [{ userAgent: '*', disallow: '/' }],
    }
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // /lp/* is NOT disallowed: campaign pages carry their own noindex meta
        // (Contentful `seo.noindex`), and Google must be able to crawl them to
        // see it. Some LPs are intentionally indexable.
        disallow: ['/api/', '/thank-you/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
