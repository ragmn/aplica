import { SectionShell } from './SectionShell'

interface Props {
  id: string
  title?: string
  items: { value: string; label: string }[]
  footnote?: string
}

/**
 * Static figures (no count-up animation: numbers are readable before JS loads and
 * never show "0"). Values are free text — only publish figures you can substantiate.
 */
export function StatsBlock({ id, title, items, footnote }: Props) {
  return (
    <SectionShell id={id} blockType="stats" tone="dark" title={title}>
      <dl className="grid grid-cols-2 gap-8 md:grid-cols-4">
        {items.map((s) => (
          <div key={s.label} className="flex flex-col-reverse text-center">
            <dt className="mt-1 text-sm text-slate-400">{s.label}</dt>
            <dd className="font-display text-4xl font-extrabold text-white md:text-5xl">{s.value}</dd>
          </div>
        ))}
      </dl>
      {footnote && <p className="mt-8 text-center text-xs text-slate-400">{footnote}</p>}
    </SectionShell>
  )
}
