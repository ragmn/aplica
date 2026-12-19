import { ChevronDown } from 'lucide-react'
import type { CmsFaq } from '@/lib/cms/types'
import { SectionShell } from './SectionShell'

interface Props {
  id: string
  tone?: 'light' | 'alt'
  title?: string
  items: CmsFaq[]
}

/** Native <details> accordion (no JS); FAQPage JSON-LD is emitted by the page. */
export function FaqBlock({ id, tone, title, items }: Props) {
  if (!items.length) return null
  return (
    <SectionShell id={id} blockType="faq" tone={tone} title={title ?? 'Frequently asked questions'}>
      <div className="max-w-3xl divide-y divide-slate-200 rounded-2xl bg-surface shadow-inner-border">
        {items.map((f) => (
          <details key={f.question} className="group px-6 py-5">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
              <span>{f.question}</span>
              <ChevronDown size={18} className="mt-0.5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">{f.answer}</p>
          </details>
        ))}
      </div>
    </SectionShell>
  )
}
