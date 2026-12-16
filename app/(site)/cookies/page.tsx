/*
 * LEGAL REVIEW REQUIRED before launch.
 * Categories must match the consent banner (CookieYes + Google Consent Mode v2):
 * necessary, analytics, marketing. Region defaults per plan §3.1: SA, OM, QA
 * opt-in for marketing; IN, AE, KW, BH notice + opt-out (pending legal review).
 * OWNER-CONFIRM: final cookie list once GTM tags are live (CookieYes can scan it).
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { company } from '@/data/company'

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'How Aplica Technologies uses cookies and similar technologies, and how you can control them.',
  alternates: { canonical: '/cookies' },
}

const LAST_UPDATED = '8 December 2026'

const categories = [
  {
    name: 'Necessary',
    purpose:
      'Needed for the Site to work and to keep it secure: remembering your cookie choices, protecting forms from spam and bots, and load balancing. These cannot be switched off.',
    examples: 'Consent preference cookie (cookieyes-consent); Cloudflare Turnstile security cookies.',
  },
  {
    name: 'Analytics',
    purpose:
      'Help us understand how visitors use the Site (pages viewed, time on page, where visits come from) so we can improve it.',
    examples:
      'Google Analytics (_ga, _ga_*); Microsoft Clarity (_clck, _clsk); HubSpot analytics (hubspotutk, __hstc, __hssc, __hssrc).',
  },
  {
    name: 'Marketing',
    purpose:
      'Record which campaign or advert brought you to the Site and measure whether it led to an enquiry, and let advertising platforms show relevant adverts and measure their results.',
    examples:
      'Aplica campaign attribution cookies (apl_ft, apl_lt); Google Ads (_gcl_au, _gcl_aw); LinkedIn Insight Tag (li_fat_id, li_sugr, bcookie); Microsoft Advertising (_uetsid, _uetvid, MUID).',
  },
]

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-surface pt-32 pb-24">
      <div className="container-xl max-w-3xl">
        <p className="eyebrow mb-4">Legal</p>
        <h1 className="mb-3 font-display text-4xl font-bold text-slate-900">Cookie Policy</h1>
        <p className="mb-12 text-sm text-slate-500">Last updated: {LAST_UPDATED}</p>

        <div className="prose-legal">
          <Section title="1. What are cookies?">
            <p>
              Cookies are small text files that a website stores on your device. We also use similar
              technologies such as tags, pixels and local storage; this policy calls them all
              &quot;cookies&quot;. Some are set by us (first-party) and some by the services we use (third-party).
            </p>
          </Section>

          <Section title="2. Cookies we use">
            <p>We group cookies into the same three categories you see in our cookie banner:</p>
            <div className="not-prose space-y-4">
              {categories.map((c) => (
                <div key={c.name} className="rounded-xl border border-slate-200 p-5">
                  <p className="mb-1 font-semibold text-slate-900">{c.name}</p>
                  <p className="mb-2 text-sm text-slate-600">{c.purpose}</p>
                  <p className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-600">Examples: </span>
                    {c.examples}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-4">
              Cookie lifetimes range from the end of your browsing session up to 13 months (our own
              first-touch attribution cookie can last up to 400 days, the maximum browsers allow).
            </p>
          </Section>

          <Section title="3. Your choices, by region">
            <p>
              Analytics and marketing cookies follow the choices you make in our cookie banner, and
              the defaults depend on where you are:
            </p>
            <ul>
              <li>
                <strong>Saudi Arabia, Oman and Qatar</strong>, and any other country whose law requires
                opt-in consent: marketing cookies are only set after you accept them.
              </li>
              <li>
                <strong>UAE, India, Kuwait, Bahrain and other countries</strong>: we show you a notice,
                and analytics and marketing cookies may be set unless you opt out.
              </li>
            </ul>
            <p>
              You can change or withdraw your choice at any time through the cookie settings option
              on this Site. We use Google Consent Mode, so Google tags adjust their behaviour to your
              choice.
            </p>
          </Section>

          <Section title="4. Browser controls">
            <p>
              You can also view, block and delete cookies in your browser settings. Blocking necessary
              cookies may stop parts of the Site, such as forms, from working.
            </p>
          </Section>

          <Section title="5. More information">
            <p>
              Our <Link href="/privacy">Privacy Policy</Link> explains how we handle personal data
              collected through cookies, who we share it with, and your rights.
            </p>
          </Section>

          <Section title="6. Changes to this policy">
            <p>We may update this policy as our tools change. The date at the top shows the latest version.</p>
          </Section>

          <Section title="7. Contact">
            <p>
              Questions about cookies? Email{' '}
              <a href={`mailto:${company.privacyEmail}`}>{company.privacyEmail}</a>.
            </p>
          </Section>
        </div>
      </div>

      <style>{legalStyles}</style>
    </div>
  )
}

const legalStyles = `
  .prose-legal { color: rgb(var(--slate-600)); line-height: 1.8; }
  .prose-legal h2 { color: rgb(var(--slate-900)); font-size: 1.125rem; font-weight: 700; margin: 2.25rem 0 0.75rem; }
  .prose-legal p { margin-bottom: 1rem; }
  .prose-legal ul { list-style: disc; padding-left: 1.5rem; margin-bottom: 1rem; }
  .prose-legal li { margin-bottom: 0.4rem; }
  .prose-legal strong { color: rgb(var(--slate-800)); }
  .prose-legal a { color: #B3121C; text-decoration: underline; }
  .prose-legal a:hover { color: #7F0D14; }
`

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  )
}
