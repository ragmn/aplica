import Link from 'next/link'
import { ArrowRight, Mail, Phone } from 'lucide-react'
import { ContactForm } from '@/components/common/ContactForm'
import { company, offices, whatsappLink } from '@/data/company'
import { PRIMARY_CTA, RESOURCES_HREF, RESPONSE_PROMISE } from '@/data/navigation'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

/**
 * Homepage final CTA (id="contact"): contact form, direct lines per office and
 * a low-commitment link to the free guides. FAQs live on /contact#faq.
 */
const whatsappMessage = 'Hi Aplica, I would like to discuss a Dynamics 365 project.'

interface FinalCTASectionProps {
  heading?: string
  intro?: string
}

export function FinalCTASection({
  heading = PRIMARY_CTA.label,
  intro = `Tell us what you need and a senior Dynamics 365 consultant will give you honest advice on scope, timeline and budget. ${RESPONSE_PROMISE}`,
}: FinalCTASectionProps = {}) {
  const officeList = [offices.uae, offices.india]

  return (
    <section
      id="contact"
      className="section-padding relative overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 60% 60% at 15% 100%, rgba(225,29,42,0.25), transparent 60%), radial-gradient(ellipse 40% 40% at 100% 0%, rgba(225,29,42,0.12), transparent 60%), #080809',
      }}
      aria-labelledby="cta-heading"
    >
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="hairline absolute inset-x-0 top-0 h-px" aria-hidden />
      <div className="container-xl relative">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          {/* Left: copy and direct contacts */}
          <div className="lg:sticky lg:top-32">
            <span className="eyebrow">Get started</span>
            <h2 id="cta-heading" className="display-lg mt-5 text-white">
              {heading}
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/55">{intro}</p>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {officeList.map((office) => (
                <div key={office.id} className="card-dark p-5">
                  <p className="text-sm font-bold text-white">{office.label}</p>
                  <p className="mt-0.5 text-xs text-white/40">{office.hours}</p>
                  <div className="mt-4 flex flex-col gap-2.5 text-sm">
                    <a
                      href={whatsappLink(office, whatsappMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-semibold text-white/80 transition-colors hover:text-white"
                      data-cta={`final_whatsapp_${office.id}`}
                    >
                      <WhatsAppIcon size={14} />
                      WhatsApp {office.whatsappDisplay}
                    </a>
                    <a
                      href={`tel:${office.phoneE164}`}
                      className="inline-flex items-center gap-2 font-semibold text-white/80 transition-colors hover:text-white"
                      data-cta={`final_call_${office.id}`}
                    >
                      <Phone size={14} className="text-brand-500" aria-hidden />
                      {office.phoneDisplay}
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <a
              href={`mailto:${company.primaryEmail}`}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white/80 transition-colors hover:text-white"
              data-cta="final_email"
            >
              <Mail size={14} className="text-brand-500" aria-hidden />
              {company.primaryEmail}
            </a>

            <p className="mt-8 border-t border-white/10 pt-6 text-sm text-white/45">
              Not ready to talk yet?{' '}
              <Link
                href={RESOURCES_HREF}
                className="inline-flex items-center gap-1 font-semibold text-brand-400 hover:text-brand-300"
                data-cta="final_resources"
              >
                Get the free cost guide <ArrowRight size={13} aria-hidden />
              </Link>
            </p>
          </div>

          {/* Right: form */}
          <div
            className="rounded-[2rem] p-6 sm:p-9"
            style={{
              background: 'linear-gradient(180deg, rgba(20,20,24,0.92), rgba(12,12,14,0.92))',
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.09), 0 40px 100px -30px rgba(225,29,42,0.35)',
            }}
          >
            <p className="font-display text-2xl font-bold text-white">Tell us about your project</p>
            <p className="mb-7 mt-1.5 text-sm text-white/45">Takes under two minutes. No obligation.</p>
            <ContactForm formLocation="home_final_cta" />
          </div>
        </div>
      </div>
    </section>
  )
}
