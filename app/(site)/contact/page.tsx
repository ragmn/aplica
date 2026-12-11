import type { Metadata } from 'next'
import { Mail, Phone, Clock, MapPin } from 'lucide-react'
import { ContactForm } from '@/components/common/ContactForm'
import { JsonLd } from '@/components/common/JsonLd'
import { breadcrumbSchema, faqSchema, homepageFaqs, localBusinessSchema } from '@/lib/schema'
import { offices, markets, whatsappLink, type OfficeId } from '@/data/company'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

export const metadata: Metadata = {
  title: 'Contact Us – Talk to a Dynamics 365 Consultant',
  description:
    'Contact Aplica Technologies in Dubai or Bengaluru. A Dynamics 365 consultant will reply within one business day. Serving the UAE, Saudi Arabia, Qatar, Oman, Kuwait, Bahrain and India.',
  alternates: { canonical: '/contact' },
}

// HubSpot Meetings replaces Calendly. On this page a '/contact' fallback would
// point to itself, so the "book directly" link is only shown for a real URL.
const bookingUrl = process.env.NEXT_PUBLIC_MEETINGS_URL ?? process.env.NEXT_PUBLIC_CALENDLY_URL ?? '/contact'
const hasExternalBooking = /^https?:\/\//.test(bookingUrl)

const contactFaqQuestions = [
  'Which countries do you serve?',
  'How much does a Dynamics 365 implementation cost?',
  'How long does a Microsoft Dynamics 365 implementation take?',
  'Can Dynamics 365 handle ZATCA and UAE e-invoicing?',
  'Do you provide ongoing support after go-live?',
]
const contactFaqs = homepageFaqs.filter((f) => contactFaqQuestions.includes(f.question))

const flags: Record<OfficeId, string> = { uae: '🇦🇪', india: '🇮🇳' }
const gccServedFromDubai = markets.filter((m) => m.code !== 'AE' && m.code !== 'IN').map((m) => m.name)

export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'Home', href: '/' }, { name: 'Contact', href: '/contact' }])} />
      <JsonLd data={faqSchema(contactFaqs)} />
      {Object.values(offices).map((o) => (
        <JsonLd key={o.id} data={localBusinessSchema(o.id)} />
      ))}

      {/* Hero */}
      <section
        className="relative overflow-hidden pt-24 pb-16"
        style={{ background: 'linear-gradient(145deg, #f0f7ff 0%, #fafcff 55%, #f5f0ff 100%)' }}
      >
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, rgba(0,108,247,0.15) 0%, transparent 70%)' }}
          aria-hidden
        />
        <div className="container-xl relative text-center max-w-2xl mx-auto">
          <span className="eyebrow mb-5">Contact</span>
          <h1
            className="mt-5 font-display font-extrabold text-slate-900"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)', lineHeight: 1.05, letterSpacing: '-0.03em' }}
          >
            Book a free consultation
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-500">
            A free 30-minute call with a senior Dynamics 365 consultant about your system, scope,
            timeline and budget. We reply within one business day.
          </p>
        </div>
      </section>

      {/* Main content */}
      <section className="section-padding bg-white">
        <div className="container-xl grid gap-12 lg:grid-cols-5">
          {/* Form */}
          {/* #form is the site-wide primary CTA target; #book is kept for older links. */}
          <div id="book" className="lg:col-span-3">
            <div
              id="form"
              className="rounded-2xl bg-white p-8"
              style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05), 0 8px 32px rgba(0,0,0,0.08)' }}
            >
              <h2 className="mb-2 text-xl font-bold text-slate-900">Tell us about your project</h2>
              {hasExternalBooking ? (
                <p className="mb-8 text-sm text-slate-500">
                  Prefer to book directly?{' '}
                  <a
                    href={bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cta="contact_book_meeting"
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    Pick a time on our calendar
                  </a>
                </p>
              ) : (
                <p className="mb-8 text-sm text-slate-500">
                  Tell us about your business and what you need. We reply within one business day.
                </p>
              )}
              <ContactForm variant="light" formLocation="contact_page" showBooking={false} />
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:col-span-2">
            {/* What to expect */}
            <div
              className="rounded-2xl p-6"
              style={{ background: '#f8faff', boxShadow: 'inset 0 0 0 1px rgba(0,108,247,0.10)' }}
            >
              <h2 className="mb-4 text-sm font-bold text-slate-900">What happens next</h2>
              <ol className="space-y-4">
                {[
                  'A consultant for your market reviews your enquiry and replies within one business day, by WhatsApp, phone or email.',
                  'A free 30-minute consultation: your current system, goals, deadlines and budget.',
                  'If Dynamics 365 is the right fit, a scoping workshop to agree requirements.',
                  'A fixed-scope, fixed-price proposal with a phased plan.',
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-blue-600"
                      style={{ background: '#eff6ff' }}
                    >
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            {/* Offices */}
            <div
              className="rounded-2xl bg-white p-6"
              style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.05), 0 8px 24px rgba(0,0,0,0.07)' }}
            >
              <h2 className="mb-4 text-sm font-bold text-slate-900">Regional contacts</h2>
              <div className="space-y-5">
                {Object.values(offices).map((o) => (
                  <div key={o.id} className="border-b border-slate-100 pb-5 last:border-0 last:pb-0">
                    <p className="mb-1 text-sm font-semibold text-slate-700">
                      <span aria-hidden>{flags[o.id]}</span> {o.label}
                    </p>
                    <p className="mb-2 text-xs text-slate-500">{o.legalName}</p>
                    <div className="space-y-1.5">
                      <a
                        href={`tel:${o.phoneE164}`}
                        data-cta={`contact_call_${o.id}`}
                        className="flex items-center gap-2 text-xs text-slate-600 hover:text-blue-600 transition-colors"
                      >
                        <Phone size={11} aria-hidden /> {o.phoneDisplay}
                      </a>
                      <a
                        href={whatsappLink(o, 'Hello Aplica, I would like to discuss a Dynamics 365 project.')}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cta={`contact_whatsapp_${o.id}`}
                        className="flex items-center gap-2 text-xs text-slate-600 hover:text-blue-600 transition-colors"
                      >
                        <WhatsAppIcon size={11} /> WhatsApp {o.whatsappDisplay}
                      </a>
                      <a
                        href={`mailto:${o.email}`}
                        data-cta={`contact_email_${o.id}`}
                        className="flex items-center gap-2 text-xs text-slate-600 hover:text-blue-600 transition-colors"
                      >
                        <Mail size={11} aria-hidden /> {o.email}
                      </a>
                      <p className="flex items-center gap-2 text-xs text-slate-500">
                        <Clock size={11} aria-hidden /> {o.hours}
                      </p>
                      <p className="flex items-start gap-2 text-xs text-slate-500">
                        <MapPin size={11} className="mt-0.5 shrink-0" aria-hidden />
                        {[o.street, o.locality, o.postalCode, o.countryName].filter(Boolean).join(', ')}
                      </p>
                    </div>
                  </div>
                ))}
                <p className="text-xs leading-relaxed text-slate-500">
                  {gccServedFromDubai.join(', ')} are served from our Dubai office.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="section-padding" style={{ background: '#f8faff' }}>
        <div className="container-xl max-w-3xl">
          <span className="eyebrow mb-4">FAQ</span>
          <h2
            className="mt-4 mb-10 font-display font-extrabold text-slate-900"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', lineHeight: 1.1, letterSpacing: '-0.025em' }}
          >
            Common questions
          </h2>
          <div className="divide-y divide-slate-100">
            {contactFaqs.map(({ question, answer }) => (
              <details key={question} className="group py-5">
                <summary className="flex cursor-pointer items-start justify-between gap-4 text-base font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                  {question}
                  <span className="mt-0.5 shrink-0 text-lg leading-none text-blue-500 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-500">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
