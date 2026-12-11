import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { InsightPost } from '@/types'

const CONTENT_DIR = path.join(process.cwd(), 'content/insights')

/**
 * Used only when a post has no publish date in its frontmatter. It is a fixed
 * value on purpose: defaulting to `new Date()` made every build look like a new
 * publish date to Google (Article `datePublished`, sitemap `lastmod`).
 */
const FALLBACK_PUBLISHED_AT = '2025-01-01'

/** Insight metadata plus the last-updated date (frontmatter `updatedAt`). */
export type InsightMeta = InsightPost & {
  /** ISO date (YYYY-MM-DD). Equals `publishedAt` when the post was never updated. */
  updatedAt: string
}

function ensureDir() {
  if (!fs.existsSync(CONTENT_DIR)) {
    try {
      fs.mkdirSync(CONTENT_DIR, { recursive: true })
    } catch {
      // Read-only filesystem at runtime (serverless): nothing to create.
    }
  }
}

/**
 * Normalises a frontmatter date to an ISO date string (YYYY-MM-DD).
 * gray-matter turns unquoted YAML dates into Date objects, quoted ones stay
 * strings, so both are handled. Returns undefined for missing/invalid values.
 */
function toIsoDate(value: unknown): string | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const date = value instanceof Date ? value : new Date(String(value))
  if (Number.isNaN(date.getTime())) return undefined
  return date.toISOString().slice(0, 10)
}

export function getAllInsightSlugs(): string[] {
  ensureDir()
  try {
    return fs
      .readdirSync(CONTENT_DIR)
      .filter((f) => f.endsWith('.mdx'))
      .map((f) => f.replace(/\.mdx$/, ''))
  } catch {
    return []
  }
}

export function getInsightBySlug(
  slug: string
): { meta: InsightMeta; content: string } | null {
  ensureDir()
  const filePath = path.join(CONTENT_DIR, `${slug}.mdx`)
  if (!fs.existsSync(filePath)) return null

  const raw = fs.readFileSync(filePath, 'utf-8')
  const { data, content } = matter(raw)

  // Frontmatter convention: `publishedAt` + `updatedAt`. Older posts used `date`
  // (and some CMS exports use `modified`), so those are accepted as fallbacks.
  const publishedAt =
    toIsoDate(data.publishedAt) ?? toIsoDate(data.date) ?? FALLBACK_PUBLISHED_AT
  const updatedAt = toIsoDate(data.updatedAt) ?? toIsoDate(data.modified) ?? publishedAt

  if (publishedAt === FALLBACK_PUBLISHED_AT && process.env.NODE_ENV !== 'production') {
    console.warn(`[mdx] ${slug}.mdx has no publishedAt in its frontmatter`)
  }

  const meta: InsightMeta = {
    slug,
    title: data.title ?? '',
    excerpt: data.excerpt ?? '',
    category: data.category ?? 'TOFU',
    readingTime: data.readingTime ?? 5,
    publishedAt,
    updatedAt,
    author: data.author ?? 'Aplica Technologies',
    // /images/insights/default.jpg does not exist; use the site OG image instead.
    coverImage: data.coverImage ?? '/images/og-default.jpg',
    tags: data.tags ?? [],
  }

  return { meta, content }
}

/** All insights, newest first. */
export function getAllInsights(): InsightMeta[] {
  return getAllInsightSlugs()
    .map((slug) => getInsightBySlug(slug)?.meta)
    .filter((meta): meta is InsightMeta => Boolean(meta))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
}
