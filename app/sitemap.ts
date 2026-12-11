import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/data/company'
import { getAllInsights } from '@/lib/mdx'
import { caseStudies } from '@/data/caseStudies'
import { listCampaignPages } from '@/lib/cms'

// Static: generated at build time. Every Contentful publish triggers a Netlify
// rebuild (build hook), so newly published campaign pages appear after that
// build; no time-based revalidation is needed.
export const dynamic = 'force-static'

/**
 * Staff-augmentation role pages. Mirrors generateStaticParams() in
 * app/(site)/hire/[role]/page.tsx; keep in sync if roles are added or renamed.
 */
const HIRE_ROLES = [
  'erp-engineers',
  'devops-engineers',
  'frontend-developers',
  'backend-developers',
  'ai-engineers',
] as const

type Entry = MetadataRoute.Sitemap[number]

function page(
  path: string,
  priority: number,
  changeFrequency: Entry['changeFrequency'] = 'monthly',
  lastModified?: string
): Entry {
  return {
    url: path === '/' ? SITE_URL : `${SITE_URL}${path}`,
    changeFrequency,
    priority,
    // Only real content dates. Pages without one omit lastModified rather than
    // claiming "changed today" on every build.
    ...(lastModified ? { lastModified } : {}),
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const insights = getAllInsights()

  const staticRoutes: MetadataRoute.Sitemap = [
    page('/', 1.0, 'weekly'),
    page('/solutions', 0.9),
    page('/industries', 0.9),
    page('/case-studies', 0.8),
    page('/insights', 0.8, 'weekly', insights[0]?.updatedAt),
    page('/about', 0.7),
    page('/contact', 0.8),
    page('/hire', 0.6),
  ]

  const hireRoutes = HIRE_ROLES.map((role) => page(`/hire/${role}`, 0.6))

  const caseStudyRoutes = caseStudies.map((cs) => page(`/case-studies/${cs.slug}`, 0.7))

  const insightRoutes = insights.map((post) =>
    page(`/insights/${post.slug}`, 0.6, 'monthly', post.updatedAt)
  )

  let campaignRoutes: MetadataRoute.Sitemap = []
  try {
    const campaigns = await listCampaignPages()
    campaignRoutes = campaigns
      .filter((lp) => !lp.noindex)
      .map((lp) => page(`/lp/${lp.slug}`, 0.5, 'monthly', lp.updatedAt || undefined))
  } catch {
    // CMS unavailable: publish the sitemap without campaign pages.
  }

  const legalRoutes = ['/privacy', '/terms', '/cookies'].map((path) => page(path, 0.2, 'yearly'))

  return [
    ...staticRoutes,
    ...hireRoutes,
    ...caseStudyRoutes,
    ...insightRoutes,
    ...campaignRoutes,
    ...legalRoutes,
  ]
}
