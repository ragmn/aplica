import type { CmsSection } from '@/lib/cms/types'
import type { CampaignContext } from './context'
import { CaseStudyRefs } from './blocks/CaseStudyRefs'
import { ComparisonTable } from './blocks/ComparisonTable'
import { CtaBanner } from './blocks/CtaBanner'
import { FaqBlock } from './blocks/FaqBlock'
import { LeadMagnetBlock } from './blocks/LeadMagnetBlock'
import { PainPoints } from './blocks/PainPoints'
import { PricingPackages } from './blocks/PricingPackages'
import { ProcessBlock } from './blocks/ProcessBlock'
import { ProofBlock } from './blocks/ProofBlock'
import { RegionalContact } from './blocks/RegionalContact'
import { RichTextBlock } from './blocks/RichTextBlock'
import { StatsBlock } from './blocks/StatsBlock'
import { TestimonialBlock } from './blocks/TestimonialBlock'
import { VideoBlock } from './blocks/VideoBlock'

/**
 * Maps each normalised CMS section to its component. To add a block type:
 * content type in Contentful → fragment in lib/contentful/queries.ts → case in
 * lib/cms/contentful.ts `section()` → `CmsSection` union in lib/cms/types.ts → case here.
 */
export function SectionRenderer({ sections, ctx }: { sections: CmsSection[]; ctx: CampaignContext }) {
  // Light sections alternate white / tinted; dark blocks keep their own tone.
  let light = 0
  return (
    <>
      {sections.map((s) => {
        const tone: 'light' | 'alt' = light++ % 2 === 0 ? 'light' : 'alt'
        switch (s.type) {
          case 'painPoints':
            return <PainPoints key={s.id} id={s.id} tone={tone} eyebrow={s.eyebrow} title={s.title} intro={s.intro} items={s.items} />
          case 'stats':
            light--
            return <StatsBlock key={s.id} id={s.id} title={s.title} items={s.items} footnote={s.footnote} />
          case 'process':
            light--
            return <ProcessBlock key={s.id} id={s.id} eyebrow={s.eyebrow} title={s.title} intro={s.intro} steps={s.steps} />
          case 'proof':
            return <ProofBlock key={s.id} id={s.id} tone={tone} title={s.title} intro={s.intro} badges={s.badges} logos={s.logos} footnote={s.footnote} />
          case 'caseStudyRefs':
            return <CaseStudyRefs key={s.id} id={s.id} tone={tone} title={s.title} intro={s.intro} slugs={s.slugs} />
          case 'testimonial':
            light--
            return <TestimonialBlock key={s.id} id={s.id} title={s.title} testimonialIds={s.testimonialIds} inline={s.inline} />
          case 'comparisonTable':
            return (
              <ComparisonTable key={s.id} id={s.id} tone={tone} title={s.title} intro={s.intro} columns={s.columns} rows={s.rows} footnote={s.footnote} />
            )
          case 'pricingPackages':
            return (
              <PricingPackages key={s.id} id={s.id} tone={tone} title={s.title} intro={s.intro} packages={s.packages} footnote={s.footnote} ctx={ctx} />
            )
          case 'richText':
            return <RichTextBlock key={s.id} id={s.id} tone={tone} title={s.title} document={s.document} />
          case 'video':
            return <VideoBlock key={s.id} id={s.id} tone={tone} title={s.title} youtubeId={s.youtubeId} caption={s.caption} />
          case 'ctaBanner':
            light--
            return <CtaBanner key={s.id} id={s.id} title={s.title} intro={s.intro} primaryCta={s.primaryCta} secondaryCta={s.secondaryCta} ctx={ctx} />
          case 'leadMagnet':
            return (
              <LeadMagnetBlock key={s.id} id={s.id} tone={tone} title={s.title} intro={s.intro} ctaLabel={s.ctaLabel} leadMagnet={s.leadMagnet} ctx={ctx} />
            )
          case 'faq':
            return <FaqBlock key={s.id} id={s.id} tone={tone} title={s.title} items={s.items} />
          case 'regionalContact':
            return (
              <RegionalContact key={s.id} id={s.id} tone={tone} title={s.title} intro={s.intro} office={s.office} whatsappText={s.whatsappText} ctx={ctx} />
            )
          default:
            return null
        }
      })}
    </>
  )
}
