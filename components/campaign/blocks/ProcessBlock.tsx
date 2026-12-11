import { ProcessTimeline } from '@/components/common/ProcessTimeline'
import { SectionShell } from './SectionShell'

interface Props {
  id: string
  eyebrow?: string
  title?: string
  intro?: string
  steps: { title: string; description?: string }[]
}

/** Reuses the site's ProcessTimeline (dark styling) with numbered steps. */
export function ProcessBlock({ id, eyebrow, title, intro, steps }: Props) {
  return (
    <SectionShell id={id} blockType="process" tone="dark" eyebrow={eyebrow} title={title} intro={intro}>
      <ProcessTimeline
        className="max-w-3xl"
        steps={steps.map((s, i) => ({
          number: String(i + 1).padStart(2, '0'),
          title: s.title,
          description: s.description ?? '',
        }))}
      />
    </SectionShell>
  )
}
