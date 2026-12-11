/**
 * Minimal Contentful GraphQL Content API client (server-only, no SDK dependency).
 *
 * Caching model — static generation (SSG) on Netlify, previous caching model (no
 * `cacheComponents`):
 * - Campaign pages are generated at build time. Publishing in Contentful calls a
 *   Netlify build hook, so every publish produces a fresh deploy (no ISR, no
 *   revalidation webhook).
 * - Published content is fetched with `cache: 'force-cache'` so pages stay static.
 *   The Next.js Data Cache lives in `.next/cache/fetch-cache`, which Netlify
 *   restores between builds; entries never expire. Every request therefore
 *   carries a build-scoped `X-Aplica-Cache-Scope` header, which is part of the
 *   Data Cache key, so a new build never reads content cached by an earlier one.
 * - Preview (Draft Mode) requests use the Content Preview API token and
 *   `cache: 'no-store'`.
 *
 * See node_modules/next/dist/docs/app/guides/caching-without-cache-components.md
 * and .../draft-mode.md ("When your CMS uses a separate draft endpoint").
 */

const GRAPHQL_HOST = 'https://graphql.contentful.com'

/**
 * Data Cache scope: unique per Netlify build/deploy (BUILD_ID / DEPLOY_ID are set
 * by Netlify). For other builds, a per-process value keeps each `next build` from
 * reusing an earlier build's data. CONTENTFUL_CACHE_SCOPE overrides both.
 */
const CACHE_SCOPE =
  process.env.CONTENTFUL_CACHE_SCOPE ||
  process.env.DEPLOY_ID ||
  process.env.BUILD_ID ||
  (process.env.NEXT_PHASE === 'phase-production-build' ? `build-${process.pid}-${Date.now()}` : 'runtime')

export interface FetchGraphQLOptions {
  /** Use the Content Preview API (draft + published content). */
  preview?: boolean
}

export class ContentfulError extends Error {
  readonly status?: number
  readonly errors?: unknown[]

  constructor(message: string, opts: { status?: number; errors?: unknown[] } = {}) {
    super(message)
    this.name = 'ContentfulError'
    this.status = opts.status
    this.errors = opts.errors
  }
}

function env() {
  return {
    space: process.env.CONTENTFUL_SPACE_ID ?? '',
    environment: process.env.CONTENTFUL_ENVIRONMENT || 'master',
    deliveryToken: process.env.CONTENTFUL_DELIVERY_TOKEN ?? '',
    previewToken: process.env.CONTENTFUL_PREVIEW_TOKEN ?? '',
  }
}

/** True when published content can be fetched (space + delivery token set). */
export function isContentfulConfigured(): boolean {
  const e = env()
  return Boolean(e.space && e.deliveryToken)
}

/** True when draft content can be fetched (space + preview token set). */
export function isContentfulPreviewConfigured(): boolean {
  const e = env()
  return Boolean(e.space && e.previewToken)
}

/** Collapse whitespace so queries stay well under Contentful's 8 KB query-size limit. */
function minify(query: string): string {
  return query.replace(/#[^\n]*/g, '').replace(/\s+/g, ' ').trim()
}

interface GraphQLResponse<T> {
  data?: T
  errors?: { message: string }[]
}

export async function fetchGraphQL<T>(
  query: string,
  variables: Record<string, unknown> = {},
  { preview = false }: FetchGraphQLOptions = {}
): Promise<T> {
  const e = env()
  const token = preview ? e.previewToken : e.deliveryToken
  if (!e.space || !token) {
    throw new ContentfulError(
      `Contentful is not configured (${preview ? 'CONTENTFUL_PREVIEW_TOKEN' : 'CONTENTFUL_DELIVERY_TOKEN'} / CONTENTFUL_SPACE_ID missing)`
    )
  }

  const url = `${GRAPHQL_HOST}/content/v1/spaces/${encodeURIComponent(e.space)}/environments/${encodeURIComponent(e.environment)}`

  const init: RequestInit = {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'X-Aplica-Cache-Scope': CACHE_SCOPE,
    },
    body: JSON.stringify({ query: minify(query), variables: { ...variables, preview } }),
  }

  init.cache = preview ? 'no-store' : 'force-cache'

  let res: Response
  try {
    res = await fetch(url, init)
  } catch (err) {
    throw new ContentfulError(`Contentful request failed: ${(err as Error).message}`)
  }

  let json: GraphQLResponse<T>
  try {
    json = (await res.json()) as GraphQLResponse<T>
  } catch {
    throw new ContentfulError(`Contentful returned a non-JSON response (HTTP ${res.status})`, {
      status: res.status,
    })
  }

  if (!res.ok || (json.errors && json.errors.length > 0 && !json.data)) {
    const msg = json.errors?.map((x) => x.message).join('; ') || `HTTP ${res.status}`
    throw new ContentfulError(`Contentful GraphQL error: ${msg}`, {
      status: res.status,
      errors: json.errors,
    })
  }

  if (json.errors?.length) {
    // Partial data (e.g. an unresolvable link to an unpublished entry). Usable; log only.
    console.warn('[contentful] partial GraphQL errors:', json.errors.map((x) => x.message).join('; '))
  }

  return json.data as T
}
