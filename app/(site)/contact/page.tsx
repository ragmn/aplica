import type { Metadata } from 'next'
import { Mail, Phone, Clock, MapPin, ArrowUpRight, Briefcase, Info } from 'lucide-react'
import { ContactForm } from '@/components/common/ContactForm'
import { JsonLd } from '@/components/common/JsonLd'
import { breadcrumbSchema, faqSchema, homepageFaqs, localBusinessSchema } from '@/lib/schema'
import { company, offices, markets, whatsappLink, mapsLink, type OfficeId } from '@/data/company'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'
import { PageHero } from '@/components/sections/PageHero'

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
      <PageHero
        eyebrow="Contact"
        align="center"
        title={
          <>
            Book a <span className="gradient-text-red">free consultation</span>
          </>
        }
        intro="A free 30-minute call with a senior Dynamics 365 consultant about your system, scope, timeline and budget. We reply within one business day."
        className="pb-12 md:pb-16"
      />

      {/* Main content */}
      <section className="bg-[#080809] pb-24 pt-4 md:pb-32">
        <div className="container-xl grid gap-12 lg:grid-cols-5">
          {/* Form */}
          {/* #form is the site-wide primary CTA target; #book is kept for older links. */}
          <div id="book" className="lg:col-span-3">
            <div
              id="form"
              className="rounded-[2rem] p-6 sm:p-9"
              style={{
                background: 'linear-gradient(180deg, rgba(20,20,24,0.95), rgba(12,12,14,0.95))',
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.09), 0 40px 100px -30px rgba(225,29,42,0.35)',
              }}
            >
              <h2 className="mb-2 font-display text-2xl font-bold text-white">Tell us about your project</h2>
              {hasExternalBooking ? (
                <p className="mb-8 text-sm text-slate-500">
                  Prefer to book directly?{' '}
                  <a
                    href={bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cta="contact_book_meeting"
                    className="font-semibold text-brand-400 hover:underline"
                  >
                    Pick a time on our calendar
                  </a>
                </p>
              ) : (
                <p className="mb-8 text-sm text-slate-500">
                  Tell us about your business and what you need. We reply within one business day.
                </p>
              )}
              <ContactForm variant="dark" formLocation="contact_page" showBooking={false} />
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:col-span-2">
            {/* What to expect */}
            <div
              className="card-dark p-7"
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
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white"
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
              className="card-dark p-7"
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
                        className="flex items-center gap-2 text-xs text-slate-600 hover:text-white transition-colors"
                      >
                        <Phone size={11} aria-hidden /> {o.phoneDisplay}
                      </a>
                      {o.altPhoneE164 && (
                        <a
                          href={`tel:${o.altPhoneE164}`}
                          data-cta={`contact_call_${o.id}_alt`}
                          className="flex items-center gap-2 text-xs text-slate-600 hover:text-white transition-colors"
                        >
                          <Phone size={11} aria-hidden /> {o.altPhoneDisplay}
                        </a>
                      )}
                      <a
                        href={whatsappLink(o, 'Hello Aplica, I would like to discuss a Dynamics 365 project.')}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cta={`contact_whatsapp_${o.id}`}
                        className="flex items-center gap-2 text-xs text-slate-600 hover:text-white transition-colors"
                      >
                        <WhatsAppIcon size={11} /> WhatsApp {o.whatsappDisplay}
                      </a>
                      <a
                        href={`mailto:${o.email}`}
                        data-cta={`contact_email_${o.id}`}
                        className="flex items-center gap-2 text-xs text-slate-600 hover:text-white transition-colors"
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

            {/* Other enquiries */}
            <div className="card-dark p-7">
              <h2 className="mb-4 text-sm font-bold text-slate-900">Other enquiries</h2>
              <div className="space-y-2.5">
                {[
                  { label: 'Sales', email: company.primaryEmail, Icon: Mail },
                  { label: 'Careers (send your CV)', email: company.careersEmail, Icon: Briefcase },
                  { label: 'Everything else', email: company.infoEmail, Icon: Info },
                ].map(({ label, email, Icon }) => (
                  <a
                    key={email}
                    href={`mailto:${email}`}
                    data-cta={`contact_email_${email.split('@')[0]}`}
                    className="flex items-center justify-between gap-3 text-xs text-slate-600 transition-colors hover:text-white"
                  >
                    <span className="flex items-center gap-2">
                      <Icon size={11} aria-hidden /> {label}
                    </span>
                    <span className="font-medium">{email}</span>
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Office maps */}
      <section id="locations" className="bg-[#080809] pb-24 md:pb-32">
        <div className="container-xl">
          <span className="eyebrow mb-4">Our offices</span>
          <h2 className="display-lg mb-10 mt-5 text-white">Visit us in Dubai or Bengaluru</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            {Object.values(offices).map((o) => (
              <div key={o.id} className="card-dark overflow-hidden p-0">
                <iframe
                  src={o.mapEmbedUrl}
                  title={`Map of the Aplica ${o.locality} office`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="block h-72 w-full border-0 md:h-80"
                />
                <div className="flex flex-wrap items-start justify-between gap-4 p-6">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      <span aria-hidden>{flags[o.id]}</span> {o.label}
                    </p>
                    <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                      {o.legalName}
                      <br />
                      {[o.street, o.locality, o.postalCode, o.countryName].filter(Boolean).join(', ')}
                    </p>
                  </div>
                  <a
                    href={mapsLink(o)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cta={`contact_directions_${o.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-400 hover:text-brand-300"
                  >
                    Get directions <ArrowUpRight size={14} aria-hidden />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="section-padding" style={{ background: '#0b0b0d' }}>
        <div className="container-xl max-w-3xl">
          <span className="eyebrow mb-4">FAQ</span>
          <h2 className="display-lg mb-10 mt-5 text-white">
            Common questions
          </h2>
          <div className="space-y-3">
            {contactFaqs.map(({ question, answer }) => (
              <details key={question} className="card-dark group px-6 py-5 open:ring-1 open:ring-brand-500/30">
                <summary className="flex cursor-pointer items-start justify-between gap-4 text-base font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                  {question}
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-lg leading-none text-brand-400 ring-1 ring-white/10 transition-transform group-open:rotate-45">+</span>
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
