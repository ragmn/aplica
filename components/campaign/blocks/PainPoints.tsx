import { CircleAlert } from 'lucide-react'
import { SectionShell } from './SectionShell'

interface Props {
  id: string
  tone?: 'light' | 'alt'
  eyebrow?: string
  title?: string
  intro?: string
  items: { title: string; description?: string }[]
}

export function PainPoints({ id, tone, eyebrow, title, intro, items }: Props) {
  return (
    <SectionShell id={id} blockType="pain-points" tone={tone} eyebrow={eyebrow} title={title} intro={intro}>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" role="list">
        {items.map((it) => (
          <li key={it.title} className="surface-card flex flex-col gap-3 p-6">
            <span className="sector-icon-bg !h-10 !w-10 text-brand-400">
              <CircleAlert size={18} aria-hidden />
            </span>
            <h3 className="font-display text-base font-bold text-slate-900">{it.title}</h3>
            {it.description && <p className="text-sm leading-relaxed text-slate-600">{it.description}</p>}
          </li>
        ))}
      </ul>
    </SectionShell>
  )
}
