import { BadgeCheck } from 'lucide-react'
import { credentials, stats } from '@/data/company'

/**
 * Homepage trust strip (section 2 of 5): client names + 2–3 credentials in one
 * compact band. Real client names only (live aplicatech.com logo wall and
 * data/testimonials.ts).
 * OWNER-CONFIRM: written permission to name each client, especially global
 * brands (Bosch, Sony), before launch and before running ads.
 */
export const trustedClients = [
  'Seven Tides',
  'AWJ Holding',
  'Albaddad',
  'Binzagr',
  "Magrudy's",
  'British Orchard',
  'Gourmet Gulf',
  'Lals',
  'SJS Decoplast',
  'Gajra New Energy',
  'IIHS',
  'Bosch',
  'Sony',
] as const

/** Text-only credential badges (no Microsoft logo artwork). Never more than 3. */
function credentialBadges(): string[] {
  const badges: string[] = []
  if (credentials.solutionsPartnerVerified) badges.push(credentials.solutionsPartnerLabel)
  if (credentials.cspPartner) badges.push('Microsoft Cloud Solution Provider')
  if (credentials.aiCloudPartner) badges.push('Microsoft AI Cloud Partner')
  badges.push(`${stats.yearsExperience}+ years, since ${stats.foundedYear}`)
  return badges.slice(0, 3)
}

interface TrustBarProps {
  heading?: string
  clients?: readonly string[]
  showCredentials?: boolean
}

export function TrustBar({
  heading = 'Trusted by businesses in the UAE, Saudi Arabia and India',
  clients = trustedClients,
  showCredentials = true,
}: TrustBarProps = {}) {
  return (
    <section className="border-b border-slate-100 bg-white py-8" aria-labelledby="trust-heading">
      <div className="container-xl space-y-5">
        <h2
          id="trust-heading"
          className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-slate-400"
        >
          {heading}
        </h2>

        <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2">
          {clients.map((client) => (
            <li key={client} className="font-display text-sm font-bold tracking-tight text-slate-400 md:text-base">
              {client}
            </li>
          ))}
        </ul>

        {showCredentials && (
          <ul className="flex flex-wrap items-center justify-center gap-2.5" aria-label="Credentials">
            {credentialBadges().map((badge) => (
              <li
                key={badge}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-600"
              >
                <BadgeCheck size={13} className="shrink-0 text-blue-600" aria-hidden />
                {badge}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
