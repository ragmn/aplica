import type { Metadata } from 'next'
import Link from 'next/link'
import Script from 'next/script'
import { ArrowRight, Layers, Building2, BookOpen, Briefcase, Phone, Mail } from 'lucide-react'
import { company, primaryOffice, whatsappLink } from '@/data/company'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

export const metadata: Metadata = {
  title: 'Page not found',
  description: `The page you are looking for has moved or no longer exists. Explore ${company.brand}'s Dynamics 365 solutions, case studies and insights, or contact our team.`,
  robots: { index: false, follow: true },
}

const destinations = [
  {
    href: '/solutions',
    label: 'Dynamics 365 solutions',
    description: 'Business Central, Finance & Operations, CRM, migrations and support.',
    Icon: Layers,
  },
  {
    href: '/industries',
    label: 'Industries',
    description: 'Construction, distribution, real estate, manufacturing and more.',
    Icon: Building2,
  },
  {
    href: '/case-studies',
    label: 'Case studies',
    description: 'How clients in the GCC and India run on Dynamics 365.',
    Icon: Briefcase,
  },
  {
    href: '/insights',
    label: 'Insights',
    description: 'Guides on costs, timelines, licensing and compliance.',
    Icon: BookOpen,
  },
] as const

export default function NotFound() {
  const whatsappHref = whatsappLink(
    primaryOffice,
    'Hi Aplica, I could not find a page on your website. Can you help?'
  )

  // Root not-found renders outside the (site) route group, so it brings its own chrome.
  return (
    <>
      <Header />
      <main>
      {/* Analytics: lets GA4 report broken inbound links and old URLs that still get traffic. */}
      <Script id="page-not-found-event">
        {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'page_not_found',page_path:location.pathname+location.search,page_referrer:document.referrer});`}
      </Script>

      <section className="bg-[rgb(var(--surface-alt))] pb-20 pt-36 md:pb-28 md:pt-44">
        <div className="container-xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#E11D2A]">Error 404</p>
            <h1 className="mt-4 font-display text-3xl font-bold text-slate-900 md:text-5xl">
              We couldn&rsquo;t find that page
            </h1>
            <p className="mt-5 text-base text-slate-600 md:text-lg">
              The page may have moved during our website update, or the link may be out of date.
              Here are the most useful places to continue.
            </p>
          </div>

          <ul className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-2">
            {destinations.map(({ href, label, description, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  data-cta={`404_${href.slice(1)}`}
                  className="group flex h-full items-start gap-4 rounded-2xl bg-surface p-5 shadow-sm ring-1 ring-slate-200 transition hover:ring-[#E11D2A]/40"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[rgb(var(--tint))] text-[#E11D2A]">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="flex items-center gap-1.5 font-semibold text-slate-900">
                      {label}
                      <ArrowRight
                        size={14}
                        aria-hidden="true"
                        className="transition-transform group-hover:translate-x-0.5"
                      />
                    </span>
                    <span className="mt-1 block text-sm text-slate-500">{description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mx-auto mt-12 max-w-4xl rounded-2xl bg-surface p-6 text-center shadow-sm ring-1 ring-slate-200 md:p-8">
            <h2 className="text-xl font-bold text-slate-900">Looking for something specific?</h2>
            <p className="mt-2 text-sm text-slate-600">
              Talk to a Dynamics 365 consultant at our Dubai or Bengaluru office.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/contact" className="btn-primary" data-cta="404_contact">
                Contact our team
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
                data-cta="404_whatsapp"
              >
                <WhatsAppIcon size={16} />
                WhatsApp us
              </a>
            </div>
            <div className="mt-6 flex flex-col items-center justify-center gap-2 text-sm text-slate-500 sm:flex-row sm:gap-6">
              <a
                href={`tel:${primaryOffice.phoneE164}`}
                className="inline-flex items-center gap-1.5 hover:text-[#E11D2A]"
              >
                <Phone size={14} aria-hidden="true" />
                {primaryOffice.phoneDisplay}
              </a>
              <a
                href={`mailto:${company.primaryEmail}`}
                className="inline-flex items-center gap-1.5 hover:text-[#E11D2A]"
              >
                <Mail size={14} aria-hidden="true" />
                {company.primaryEmail}
              </a>
            </div>
          </div>
        </div>
      </section>
      </main>
      <Footer />
    </>
  )
}
