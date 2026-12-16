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
    <section
      id="resources"
      className="section-padding relative"
      style={{ background: 'linear-gradient(180deg, #0b0b0d 0%, #080809 100%)' }}
      aria-labelledby="resources-heading"
    >
      <div className="hairline absolute inset-x-0 top-0 h-px" aria-hidden />
      <div className="container-xl">
        <div className="mb-12 max-w-2xl">
          <span className="eyebrow">Free guides</span>
          <h2 id="resources-heading" className="display-lg mt-5 text-white">
            Plan your Dynamics 365 project
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-white/55">
            Practical guides for finance and IT leaders in the GCC and India who are budgeting, comparing
            partners or planning a migration.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {leadMagnets.map((asset) => {
            const Icon = iconMap[asset.icon] ?? BookOpen
            return (
              <div key={asset.id} className="card-dark spotlight flex flex-col p-7">
                <div className="mb-6 flex items-center justify-between">
                  <span
                    className="inline-flex h-12 w-12 items-center justify-center rounded-2xl text-brand-400"
                    style={{
                      background: 'linear-gradient(135deg, rgba(225,29,42,0.22), rgba(225,29,42,0.05))',
                      boxShadow: 'inset 0 0 0 1px rgba(225,29,42,0.3)',
                    }}
                  >
                    <Icon size={22} aria-hidden />
                  </span>
                  <span className="tag-pill capitalize">{asset.category}</span>
                </div>

                <h3 className="mb-2 font-display text-xl font-bold text-white">{asset.title}</h3>
                <p className="mb-7 flex-1 text-sm leading-relaxed text-white/55">{asset.description}</p>

                <LeadMagnetForm assetId={asset.id} assetTitle={asset.title} formLocation={formLocation} />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
