import Link from 'next/link'
import { ArrowRight, Mail, Phone } from 'lucide-react'
import { ContactForm } from '@/components/common/ContactForm'
import { company, offices, whatsappLink } from '@/data/company'
import { PRIMARY_CTA, RESOURCES_HREF, RESPONSE_PROMISE } from '@/data/navigation'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

/**
 * Homepage final CTA (section 5 of 5, id="contact"): contact form, direct lines
 * per office and a low-commitment link to the free guides.
 * FAQs (and their FAQPage schema) live on /contact#faq, not here.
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
    <section id="contact" className="section-padding section-dark" aria-labelledby="cta-heading">
      <div className="container-xl">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
          {/* Left: copy and direct contacts */}
          <div>
            <span className="eyebrow" style={{ color: '#6eaaff' }}>
              Get started
            </span>
            <h2
              id="cta-heading"
              className="mt-4 font-display font-extrabold text-white"
              style={{ fontSize: 'clamp(1.875rem, 3.5vw, 2.75rem)', lineHeight: 1.1, letterSpacing: '-0.025em' }}
            >
              {heading}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-400">{intro}</p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {officeList.map((office) => (
                <div
                  key={office.id}
                  className="rounded-2xl p-5"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <p className="text-sm font-bold text-white">{office.label}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{office.hours}</p>
                  <div className="mt-3 flex flex-col gap-2 text-sm">
                    <a
                      href={whatsappLink(office, whatsappMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-semibold text-slate-200 hover:text-white"
                      data-cta={`final_whatsapp_${office.id}`}
                    >
                      <WhatsAppIcon size={14} />
                      WhatsApp {office.whatsappDisplay}
                    </a>
                    <a
                      href={`tel:${office.phoneE164}`}
                      className="inline-flex items-center gap-2 font-semibold text-slate-200 hover:text-white"
                      data-cta={`final_call_${office.id}`}
                    >
                      <Phone size={14} className="text-blue-400" aria-hidden />
                      {office.phoneDisplay}
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <a
              href={`mailto:${company.primaryEmail}`}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-white"
              data-cta="final_email"
            >
              <Mail size={14} className="text-blue-400" aria-hidden />
              {company.primaryEmail}
            </a>

            <p className="mt-8 border-t border-white/10 pt-6 text-sm text-slate-400">
              Not ready to talk yet?{' '}
              <Link
                href={RESOURCES_HREF}
                className="inline-flex items-center gap-1 font-semibold text-blue-300 hover:text-blue-200"
                data-cta="final_resources"
              >
                Get the free cost guide <ArrowRight size={13} aria-hidden />
              </Link>
            </p>
          </div>

          {/* Right: form */}
          <div
            className="rounded-3xl p-6 sm:p-8"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <p className="mb-6 font-display text-lg font-bold text-white">Tell us about your project</p>
            <ContactForm formLocation="home_final_cta" />
          </div>
        </div>
      </div>
    </section>
  )
}
