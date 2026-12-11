/**
 * CMS adapter entry point — the ONLY CMS module the app imports.
 *
 * Today the campaign pages come from Contentful (lib/cms/contentful.ts). To switch
 * to another headless CMS (e.g. Sanity), implement `CmsAdapter` from ./types in a
 * new file and change `adapter` below; routes, components and the draft-mode
 * route keep working unchanged.
 *
 * Publishing model: static generation. Every publish in Contentful triggers a
 * Netlify build hook; the build fetches all published pages and prerenders them.
 */
import { cache } from 'react'
import { contentfulAdapter } from './contentful'
import type { CampaignPage, CampaignPageSummary, CampaignRoute, CmsAdapter, GetCampaignPageOptions } from './types'

const adapter: CmsAdapter = contentfulAdapter

export type * from './types'
export { campaignAvailability, isWithinSchedule, safeRedirect } from './schedule'

/** Whether the CMS has credentials (published or preview). */
export function isCmsConfigured(preview = false): boolean {
  return adapter.isConfigured(preview)
}

// Deduplicate within one request: generateMetadata and the page both ask for the
// same entry, and POST (GraphQL) fetches are not memoised by React.
const getCampaignPageCached = cache(
  (slug: string, preview: boolean): Promise<CampaignPage | null> =>
    adapter.getCampaignPage(slug, { preview })
)

/**
 * A campaign page by slug, or null when it does not exist or the CMS is not
 * configured. Throws on CMS/network errors (a failing build keeps the previous
 * Netlify deploy live instead of publishing a broken page).
 */
export async function getCampaignPage(
  slug: string,
  { preview = false }: GetCampaignPageOptions = {}
): Promise<CampaignPage | null> {
  return getCampaignPageCached(slug, preview)
}

const listCampaignRoutesCached = cache((): Promise<CampaignRoute[]> => adapter.listCampaignRoutes())

/**
 * Every published page the public can reach (live, paused, expired) — for
 * generateStaticParams. Throws on CMS errors so the build fails loudly instead of
 * deploying a site without its campaign pages. [] when the CMS is not configured.
 */
export async function listCampaignRoutes(): Promise<CampaignRoute[]> {
  return listCampaignRoutesCached()
}

/**
 * Cheap guard for slugs that were not prerendered: true when the slug belongs to a
 * published page. Reads the same (Data-Cached) list as the build, so random/bot
 * URLs cost no per-slug Contentful call. Fails open (true) on CMS errors so a
 * real page is never hidden by a transient error.
 */
export async function isPublishedCampaignSlug(slug: string): Promise<boolean> {
  if (!adapter.isConfigured(false)) return false
  try {
    const routes = await listCampaignRoutesCached()
    return routes.some((r) => r.slug === slug)
  } catch (err) {
    console.error('[cms] route list failed, falling back to a direct lookup:', (err as Error).message)
    return true
  }
}

/**
 * Live, in-schedule campaign pages for the sitemap. Returns [] when the CMS is not
 * configured or on any error. `noindex` is true unless the editor switched it off
 * (variants are always noindex) — the sitemap must only list entries with
 * `noindex === false`.
 */
export async function listCampaignPages(): Promise<Array<{ slug: string; noindex: boolean; updatedAt: string }>> {
  try {
    const list: CampaignPageSummary[] = await adapter.listCampaignPages()
    return list
  } catch {
    return []
  }
}
