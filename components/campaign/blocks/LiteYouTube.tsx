'use client'

import { useState } from 'react'
import { Play } from 'lucide-react'
import { track } from '@/lib/analytics'

/**
 * Click-to-load YouTube embed: shows the thumbnail only (no third-party JS or
 * cookies until the visitor clicks), then swaps in a youtube-nocookie iframe.
 */
export function LiteYouTube({ id, title }: { id: string; title: string }) {
  const [active, setActive] = useState(false)

  if (active) {
    return (
      <div className="relative aspect-video overflow-hidden rounded-3xl bg-black shadow-card">
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => {
        setActive(true)
        track('video_start', { video_title: title, video_provider: 'youtube', video_id: id })
      }}
      className="group relative block aspect-video w-full overflow-hidden rounded-3xl bg-slate-900 shadow-card"
      aria-label={`Play video: ${title}`}
      data-cta="lp_video_play"
      data-cta-location="section"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover opacity-90 transition group-hover:opacity-100"
      />
      <span className="absolute left-1/2 top-1/2 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-cta text-white shadow-cta transition group-hover:scale-105">
        <Play size={26} className="ml-1" fill="currentColor" aria-hidden />
      </span>
    </button>
  )
}
