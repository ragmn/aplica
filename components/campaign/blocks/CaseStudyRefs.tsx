import { CaseStudyCard } from '@/components/common/CaseStudyCard'
import { caseStudies } from '@/data/caseStudies'
import { SectionShell } from './SectionShell'

interface Props {
  id: string
  tone?: 'light' | 'alt'
  title?: string
  intro?: string
  /** Slugs from data/caseStudies.ts; unknown slugs are skipped. */
  slugs: string[]
}

export function CaseStudyRefs({ id, tone, title, intro, slugs }: Props) {
  const items = slugs
    .map((s) => caseStudies.find((c) => c.slug === s))
    .filter((c): c is (typeof caseStudies)[number] => Boolean(c))
    .slice(0, 3)
  if (!items.length) return null
  return (
    <SectionShell id={id} blockType="case-studies" tone={tone} title={title ?? 'Recent client outcomes'} intro={intro}>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((c, i) => (
          <CaseStudyCard key={c.slug} caseStudy={c} index={i} />
        ))}
      </div>
    </SectionShell>
  )
}
