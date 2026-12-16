import { BadgeCheck } from 'lucide-react'
import { credentials, stats } from '@/data/company'

/**
 * Homepage trust strip: client names in a slow marquee + up to 3 credentials.
 * Real client names only (live aplicatech.com logo wall and data/testimonials.ts).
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
    <section className="relative bg-[#080809] py-10" aria-labelledby="trust-heading">
      <div className="hairline absolute inset-x-0 top-0 h-px" aria-hidden />
      <div className="container-xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-10">
          <h2
            id="trust-heading"
            className="shrink-0 text-xs font-semibold uppercase leading-relaxed tracking-[0.18em] text-white/40 lg:max-w-[15rem]"
          >
            {heading}
          </h2>

          {/* Marquee: list rendered twice for a seamless loop; the copy is hidden from AT. */}
          <div
            className="relative min-w-0 flex-1 overflow-hidden"
            style={{ maskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)' }}
          >
            <div className="animate-marquee flex w-max items-center hover:[animation-play-state:paused]">
              {[0, 1].map((copy) => (
                <ul key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1 || undefined}>
                  {clients.map((client) => (
                    <li
                      key={client}
                      className="flex items-center whitespace-nowrap px-6 font-display text-lg font-bold tracking-tight text-white/45 transition-colors hover:text-white md:text-xl"
                    >
                      {client}
                      <span className="ml-12 h-1 w-1 rounded-full bg-brand-600/70" aria-hidden />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>

        {showCredentials && (
          <ul className="mt-8 flex flex-wrap items-center gap-2.5" aria-label="Credentials">
            {credentialBadges().map((badge) => (
              <li
                key={badge}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-white/65 ring-1 ring-white/10"
              >
                <BadgeCheck size={13} className="shrink-0 text-brand-500" aria-hidden />
                {badge}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="hairline absolute inset-x-0 bottom-0 h-px" aria-hidden />
    </section>
  )
}
