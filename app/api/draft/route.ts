import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getCampaignPage, isCmsConfigured } from '@/lib/cms'
import { safeEqual } from '@/lib/cms/secrets'

/**
 * Contentful "Open preview" → GET /api/draft?secret=<CONTENTFUL_PREVIEW_SECRET>&slug=<slug>
 * Validates the secret, confirms the entry exists in the Preview API, enables
 * Draft Mode and redirects to the slug *from the CMS record* (no open redirect).
 * See node_modules/next/dist/docs/app/guides/draft-mode.md.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const secret = searchParams.get('secret')
  // Accept "my-slug", "/my-slug" or "/lp/my-slug".
  const slug = (searchParams.get('slug') ?? '').replace(/^\/+/, '').replace(/^lp\//, '').trim()

  if (!safeEqual(secret, process.env.CONTENTFUL_PREVIEW_SECRET)) {
    return new Response('Invalid token', { status: 401 })
  }
  if (!slug) {
    return new Response('Missing slug', { status: 400 })
  }
  if (!isCmsConfigured(true)) {
    return new Response('Preview is not configured (CONTENTFUL_PREVIEW_TOKEN missing)', { status: 500 })
  }

  let page
  try {
    page = await getCampaignPage(slug, { preview: true })
  } catch (err) {
    console.error('[draft] preview fetch failed:', (err as Error).message)
    return new Response('Could not load the draft from Contentful', { status: 502 })
  }
  if (!page) {
    return new Response('No campaign page with that slug (is the slug field filled in?)', { status: 404 })
  }

  const draft = await draftMode()
  draft.enable()
  redirect(`/lp/${page.slug}`)
}
