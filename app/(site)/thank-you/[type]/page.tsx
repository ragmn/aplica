import type { Metadata } from 'next'
import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, CalendarDays, CheckCircle2, MessageCircle } from 'lucide-react'
import { offices, whatsappLink } from '@/data/company'
import { BOOKING_IS_EXTERNAL, BOOKING_URL } from '@/lib/leads/client'
import { ThankYouDynamic } from './ThankYouDynamic'

const TYPES = ['contact', 'download', 'newsletter', 'campaign'] as const
type ThankYouType = (typeof TYPES)[number]

export const metadata: Metadata = {
  title: 'Thank you',
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
}

/**
 * Statically generated (SSG): one page per type at build time, 404 for anything
 * else. Query-string data (?lid=, ?dl=) is read in the browser by
 * ThankYouDynamic; the download token is verified by /api/download/[token].
 */
export const dynamicParams = false

export function generateStaticParams() {
  return TYPES.map((type) => ({ type }))
}

interface PageProps {
  params: Promise<{ type: string }>
}

const COPY: Record<ThankYouType, { eyebrow: string; title: string; body: string }> = {
  contact: {
    eyebrow: 'Enquiry received',
    title: 'Thank you. We will be in touch shortly.',
    body: 'A Dynamics 365 consultant from our GCC or India team will review your requirements. We reply within one business day. If it is urgent, book a call or message us on WhatsApp now.',
  },
  campaign: {
    eyebrow: 'Request received',
    title: 'Thank you. Your request is with our team.',
    body: 'A Dynamics 365 consultant will review your request. We reply within one business day. To move faster, pick a time that suits you below.',
  },
  download: {
    eyebrow: 'Your resource is ready',
    title: 'Thank you. Your download is starting.',
    body: 'If the download does not start automatically, use the button below. The link stays valid for 7 days.',
  },
  newsletter: {
    eyebrow: 'Subscribed',
    title: 'Thank you for subscribing.',
    body: 'You will receive practical Dynamics 365 insights for GCC and India businesses. You can unsubscribe at any time from any email.',
  },
}

function isHubSpotMeetings(url: string) {
  try {
    const host = new URL(url).hostname
    return host === 'meetings.hubspot.com' || /^meetings(-[a-z0-9]+)?\.hubspot\.com$/.test(host)
  } catch {
    return false
  }
}

export default async function ThankYouPage({ params }: PageProps) {
  const { type } = await params
  if (!(TYPES as readonly string[]).includes(type)) notFound()
  const kind = type as ThankYouType
  const copy = COPY[kind]

  const embedMeetings =
    (kind === 'contact' || kind === 'campaign') && isHubSpotMeetings(BOOKING_URL)
  const meetingsEmbedSrc = embedMeetings
    ? `${BOOKING_URL}${BOOKING_URL.includes('?') ? '&' : '?'}embed=true`
    : undefined

  return (
    <>
      <section
        className="relative overflow-hidden pt-28 pb-16"
        style={{ background: 'linear-gradient(145deg, #f0f7ff 0%, #fafcff 55%, #f5f0ff 100%)' }}
      >
        <div className="container-xl relative mx-auto max-w-2xl text-center">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 size={28} className="text-emerald-600" aria-hidden />
          </div>
          <span className="eyebrow">{copy.eyebrow}</span>
          <h1
            className="mt-5 font-display font-extrabold text-slate-900"
            style={{ fontSize: 'clamp(2rem, 4.5vw, 3rem)', lineHeight: 1.1, letterSpacing: '-0.02em' }}
          >
            {copy.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">{copy.body}</p>

          <Suspense fallback={null}>
            <ThankYouDynamic kind={kind} />
          </Suspense>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container-xl mx-auto max-w-4xl">
          <h2 className="text-center font-display text-2xl font-bold text-slate-900">What would you like to do next?</h2>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <a
              href={BOOKING_URL}
              {...(BOOKING_IS_EXTERNAL ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              data-cta="thankyou_book_call"
              data-cta-location="thank_you"
              className="group flex flex-col rounded-2xl border border-slate-200 p-6 transition-colors hover:border-cta"
            >
              <CalendarDays size={22} className="text-cta" aria-hidden />
              <span className="mt-3 font-semibold text-slate-900">Book a 30-minute call</span>
              <span className="mt-1 text-sm text-slate-500">Talk through scope, timeline and budget with a consultant.</span>
            </a>
            <a
              href={whatsappLink(offices.uae, 'Hi Aplica, I just contacted you through your website.')}
              target="_blank"
              rel="noopener noreferrer"
              data-cta="thankyou_whatsapp_gcc"
              data-cta-location="thank_you"
              className="group flex flex-col rounded-2xl border border-slate-200 p-6 transition-colors hover:border-cta"
            >
              <MessageCircle size={22} className="text-cta" aria-hidden />
              <span className="mt-3 font-semibold text-slate-900">WhatsApp our GCC team</span>
              <span className="mt-1 text-sm text-slate-500">{offices.uae.whatsappDisplay}</span>
            </a>
            <a
              href={whatsappLink(offices.india, 'Hi Aplica, I just contacted you through your website.')}
              target="_blank"
              rel="noopener noreferrer"
              data-cta="thankyou_whatsapp_india"
              data-cta-location="thank_you"
              className="group flex flex-col rounded-2xl border border-slate-200 p-6 transition-colors hover:border-cta"
            >
              <MessageCircle size={22} className="text-cta" aria-hidden />
              <span className="mt-3 font-semibold text-slate-900">WhatsApp our India team</span>
              <span className="mt-1 text-sm text-slate-500">{offices.india.whatsappDisplay}</span>
            </a>
          </div>

          {meetingsEmbedSrc ? (
            <div className="mt-12">
              <h2 className="text-center font-display text-xl font-bold text-slate-900">Pick a time that suits you</h2>
              <iframe
                src={meetingsEmbedSrc}
                title="Book a meeting with Aplica"
                className="mt-6 h-[680px] w-full rounded-2xl border border-slate-200"
                loading="lazy"
              />
            </div>
          ) : null}

          <div className="mt-12 text-center">
            <Link
              href="/case-studies"
              data-cta="thankyou_case_studies"
              data-cta-location="thank_you"
              className="inline-flex items-center gap-2 text-sm font-semibold text-cta hover:text-cta-dark"
            >
              See how GCC and India businesses run on Dynamics 365
              <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
