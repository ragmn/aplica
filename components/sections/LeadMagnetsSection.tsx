import { BookOpen, Calculator, ClipboardCheck, FileText, type LucideIcon } from 'lucide-react'
import { LeadMagnetForm } from '@/components/common/LeadMagnetForm'
import { leadMagnets } from '@/data/content'

const iconMap: Record<string, LucideIcon> = {
  BookOpen,
  Calculator,
  ClipboardCheck,
  FileText,
}

/**
 * Free guides (gated lead magnets). Rendered on /insights with id="resources";
 * every "Get the free cost guide" link on the site points here
 * (data/navigation.ts RESOURCES_HREF).
 */
export function LeadMagnetsSection({ formLocation = 'insights_resources' }: { formLocation?: string } = {}) {
  return (
    <section id="resources" className="section-padding section-alt" aria-labelledby="resources-heading">
      <div className="container-xl">
        <div className="mb-10 max-w-2xl">
          <span className="eyebrow">Free guides</span>
          <h2
            id="resources-heading"
            className="mt-4 font-display font-extrabold text-slate-900"
            style={{ fontSize: 'clamp(1.875rem, 3.5vw, 2.75rem)', lineHeight: 1.1, letterSpacing: '-0.025em' }}
          >
            Plan your Dynamics 365 project
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-500">
            Practical guides for finance and IT leaders in the GCC and India who are budgeting,
            comparing partners or planning a migration.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {leadMagnets.map((asset) => {
            const Icon = iconMap[asset.icon] ?? BookOpen
            return (
              <div
                key={asset.id}
                className="flex flex-col rounded-3xl bg-white p-7"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05), 0 8px 24px rgba(0,0,0,0.06)' }}
              >
                <div className="mb-5 flex items-center gap-3">
                  <span
                    className="inline-flex h-11 w-11 items-center justify-center rounded-2xl"
                    style={{ background: '#eff6ff' }}
                  >
                    <Icon size={20} className="text-cta" aria-hidden />
                  </span>
                  <span className="tag-pill capitalize">{asset.category}</span>
                </div>

                <h3 className="mb-2 font-display text-lg font-bold text-slate-900">{asset.title}</h3>
                <p className="mb-6 flex-1 text-sm leading-relaxed text-slate-500">{asset.description}</p>

                <LeadMagnetForm assetId={asset.id} assetTitle={asset.title} formLocation={formLocation} />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
