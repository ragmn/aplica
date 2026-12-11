import { TestimonialCard } from '@/components/common/TestimonialCard'
import { testimonials } from '@/data/testimonials'
import { SectionShell } from './SectionShell'

interface Props {
  id: string
  title?: string
  testimonialIds: string[]
  inline?: { quote: string; author: string; role?: string; company?: string }
}

/** Testimonials from data/testimonials.ts by id, or one inline quote entered in the CMS. */
export function TestimonialBlock({ id, title, testimonialIds, inline }: Props) {
  const items = testimonialIds
    .map((t) => testimonials.find((x) => x.id === t))
    .filter((t): t is (typeof testimonials)[number] => Boolean(t))
    .slice(0, 3)

  if (!items.length && !inline) return null

  return (
    <SectionShell id={id} blockType="testimonials" tone="dark" title={title}>
      <div className={items.length > 1 ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3' : 'max-w-3xl'}>
        {items.map((t) => (
          <TestimonialCard key={t.id} testimonial={t} />
        ))}
        {!items.length && inline && (
          <figure className="rounded-3xl p-8" style={{ backgroundColor: '#1f1f1f', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.07)' }}>
            <blockquote className="font-display text-lg font-medium leading-relaxed text-slate-200">
              &ldquo;{inline.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-6">
              <p className="text-sm font-bold text-white">{inline.author}</p>
              {(inline.role || inline.company) && (
                <p className="mt-0.5 text-xs text-slate-400">{[inline.role, inline.company].filter(Boolean).join(', ')}</p>
              )}
            </figcaption>
          </figure>
        )}
      </div>
    </SectionShell>
  )
}
