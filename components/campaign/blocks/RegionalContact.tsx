import { Mail, MapPin, Phone } from 'lucide-react'
import { offices, whatsappLink, type Office } from '@/data/company'
import { campaignWhatsappText, type CampaignContext } from '../context'
import { SectionShell } from './SectionShell'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

interface Props {
  id: string
  tone?: 'light' | 'alt'
  title?: string
  intro?: string
  office: 'auto' | 'uae' | 'india' | 'both'
  whatsappText?: string
  ctx: CampaignContext
}

/** Phone, WhatsApp (prefill tagged with the campaign id) and office address for the page's market. */
export function RegionalContact({ id, tone, title, intro, office, whatsappText, ctx }: Props) {
  const list: Office[] =
    office === 'both' || (office === 'auto' && ctx.multiRegion)
      ? [offices.uae, offices.india]
      : office === 'uae'
        ? [offices.uae]
        : office === 'india'
          ? [offices.india]
          : [ctx.office]
  const text = whatsappText ? campaignWhatsappText(ctx.campaignId, whatsappText) : ctx.whatsappText

  return (
    <SectionShell id={id} blockType="regional-contact" tone={tone} title={title ?? 'Talk to our team'} intro={intro}>
      <div className={list.length > 1 ? 'grid gap-6 md:grid-cols-2' : 'max-w-xl'}>
        {list.map((o) => (
          <div key={o.id} className="surface-card p-7">
            <h3 className="font-display text-lg font-bold text-slate-900">{o.label}</h3>
            <address className="mt-3 flex items-start gap-2.5 text-sm not-italic leading-relaxed text-slate-600">
              <MapPin size={16} className="mt-0.5 shrink-0 text-brand-400" aria-hidden />
              <span>
                {[o.street, o.locality, o.region, o.postalCode, o.countryName].filter(Boolean).join(', ')}
              </span>
            </address>
            <p className="mt-2 text-xs text-slate-500">{o.hours}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={`tel:${o.phoneE164}`} className="btn-ghost !px-5 !py-2.5" data-cta="lp_call" data-cta-location="section">
                <Phone size={15} aria-hidden />
                {o.phoneDisplay}
              </a>
              <a
                href={whatsappLink(o, text)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost !px-5 !py-2.5"
                data-cta="lp_whatsapp"
                data-cta-location="section"
              >
                <WhatsAppIcon size={15} />
                WhatsApp
              </a>
              <a href={`mailto:${o.email}`} className="btn-ghost !px-5 !py-2.5" data-cta="lp_email" data-cta-location="section">
                <Mail size={15} aria-hidden />
                Email
              </a>
            </div>
          </div>
        ))}
      </div>
    </SectionShell>
  )
}
