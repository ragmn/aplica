interface DraftBannerProps {
  slug: string
  status: string
  /** Why the public would not see this page right now (status/date), if any. */
  publicNote?: string
}

/**
 * Shown only in draft mode. Exit posts to /api/draft/disable (a form, not a Link,
 * so it is never prefetched) and returns to the same LP.
 */
export function DraftBanner({ slug, status, publicNote }: DraftBannerProps) {
  return (
    <aside
      role="status"
      className="palette-fixed sticky top-0 z-50 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-amber-400 px-4 py-2 text-center text-sm font-medium text-slate-900"
    >
      <span>
        Preview mode: you are viewing draft content (status: <strong>{status}</strong>).
        {publicNote ? ` ${publicNote}` : ''} After you publish, the live site updates in about 2–4 minutes.
      </span>
      <form action="/api/draft/disable" method="post">
        <input type="hidden" name="redirect" value={`/lp/${slug}`} />
        <button type="submit" className="rounded-full bg-night-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-700">
          Exit preview
        </button>
      </form>
    </aside>
  )
}
