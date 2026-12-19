import { Check, Minus } from 'lucide-react'
import { SectionShell } from './SectionShell'

interface Props {
  id: string
  tone?: 'light' | 'alt'
  title?: string
  intro?: string
  /** Header row; first entry labels the row-name column (may be empty). */
  columns: string[]
  rows: { label: string; cells: string[] }[]
  footnote?: string
}

const YES = new Set(['yes', 'y', 'true', '✓', '✔'])
const NO = new Set(['no', 'n', 'false', '-', '—', '✗', '✕'])

function Cell({ value }: { value: string }) {
  const v = value.trim().toLowerCase()
  if (YES.has(v))
    return (
      <span className="inline-flex items-center text-emerald-400">
        <Check size={18} strokeWidth={3} aria-hidden />
        <span className="sr-only">Yes</span>
      </span>
    )
  if (NO.has(v))
    return (
      <span className="inline-flex items-center text-slate-400">
        <Minus size={18} aria-hidden />
        <span className="sr-only">No</span>
      </span>
    )
  return <>{value}</>
}

/** Feature comparison (e.g. Tally vs Business Central). Scrolls horizontally on small screens. */
export function ComparisonTable({ id, tone, title, intro, columns, rows, footnote }: Props) {
  const width = Math.max(columns.length, ...rows.map((r) => r.cells.length + 1))
  const head = Array.from({ length: width }, (_, i) => columns[i] ?? '')
  return (
    <SectionShell id={id} blockType="comparison" tone={tone} title={title} intro={intro}>
      <div className="overflow-x-auto rounded-2xl bg-surface shadow-inner-border">
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-slate-50">
              {head.map((c, i) => (
                <th
                  key={i}
                  scope="col"
                  className={i === width - 1 ? 'px-5 py-4 font-display font-bold text-brand-400' : 'px-5 py-4 font-display font-bold text-slate-900'}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-t border-slate-100">
                <th scope="row" className="px-5 py-4 font-semibold text-slate-800">
                  {r.label}
                </th>
                {Array.from({ length: width - 1 }, (_, i) => (
                  <td key={i} className="px-5 py-4 text-slate-600">
                    <Cell value={r.cells[i] ?? ''} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footnote && <p className="mt-4 text-xs text-slate-500">{footnote}</p>}
    </SectionShell>
  )
}
