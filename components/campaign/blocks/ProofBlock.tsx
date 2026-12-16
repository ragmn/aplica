import Image from 'next/image'
import { ShieldCheck } from 'lucide-react'
import type { CmsImage } from '@/lib/cms/types'
import { cfImage } from '../context'
import { SectionShell } from './SectionShell'

interface Props {
  id: string
  tone?: 'light' | 'alt'
  title?: string
  intro?: string
  badges: string[]
  logos: CmsImage[]
  footnote?: string
}

/** Credentials as text badges plus optional client/partner logos (from Contentful assets). */
export function ProofBlock({ id, tone, title, intro, badges, logos, footnote }: Props) {
  return (
    <SectionShell id={id} blockType="proof" tone={tone} title={title} intro={intro}>
      {badges.length > 0 && (
        <ul className="flex flex-wrap gap-3" role="list">
          {badges.map((b) => (
            <li key={b} className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm font-semibold text-slate-800 shadow-card">
              <ShieldCheck size={16} className="text-cta" aria-hidden />
              {b}
            </li>
          ))}
        </ul>
      )}
      {logos.length > 0 && (
        <ul className="mt-10 grid grid-cols-2 items-center gap-8 sm:grid-cols-3 md:grid-cols-6" role="list">
          {logos.map((l) => (
            <li key={l.url} className="flex items-center justify-center">
              <Image
                src={cfImage(l.url, 320)}
                alt={l.alt}
                width={l.width ?? 160}
                height={l.height ?? 64}
                unoptimized
                loading="lazy"
                className="h-10 w-auto object-contain opacity-80 grayscale transition hover:opacity-100 hover:grayscale-0"
              />
            </li>
          ))}
        </ul>
      )}
      {footnote && <p className="mt-6 text-xs text-slate-500">{footnote}</p>}
    </SectionShell>
  )
}
