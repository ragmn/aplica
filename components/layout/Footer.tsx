import Link from 'next/link'
import Image from 'next/image'
import { Mail, Phone, BadgeCheck } from 'lucide-react'
import { footerLinks, PRIMARY_CTA, RESPONSE_PROMISE } from '@/data/navigation'
import { company, offices, credentials, whatsappLink } from '@/data/company'
import { NewsletterForm } from '@/components/common/NewsletterForm'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'

// Only claims we can evidence. The Solutions Partner designation is shown only
// once verified in Partner Center (data/company.ts credentials).
const trustBadges = [
  ...(credentials.solutionsPartnerVerified ? [credentials.solutionsPartnerLabel] : []),
  ...(credentials.cspPartner ? ['Microsoft Cloud Solution Provider (CSP)'] : []),
  'Offices in Dubai and Bengaluru',
]

const footerOffices = [offices.uae, offices.india]

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-slate-100 bg-white" role="contentinfo">

      {/* Main footer grid */}
      <div className="container-xl py-16 md:py-20">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">

          {/* Col 1: Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" aria-label="Aplica homepage" className="inline-block">
              <span className="inline-block rounded" style={{ background: '#000', padding: '10px' }}>
                <Image
                  src="/logo.png"
                  alt={company.brand}
                  width={1486}
                  height={567}
                  style={{ height: '1.875rem', width: 'auto', display: 'block' }}
                />
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-500" style={{ maxWidth: '16rem' }}>
              Microsoft Dynamics 365 partner for the GCC and India. Business Central, Finance &amp;
              Operations and CRM implementation, upgrades and support.
            </p>

            {/* Social icons */}
            <div className="mt-6 flex items-center gap-2">
              <a
                href={company.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Aplica on LinkedIn"
                data-cta="footer_linkedin"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-colors hover:border-slate-300 hover:text-slate-700"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>
              </a>
              <a
                href={company.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Aplica on Facebook"
                data-cta="footer_facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-colors hover:border-slate-300 hover:text-slate-700"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg>
              </a>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Aplica on WhatsApp"
                data-cta="footer_whatsapp_icon"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-colors hover:border-slate-300 hover:text-slate-700"
              >
                <WhatsAppIcon size={15} />
              </a>
              <a
                href={`mailto:${company.primaryEmail}`}
                aria-label="Email Aplica"
                data-cta="footer_email_icon"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition-colors hover:border-slate-300 hover:text-slate-700"
              >
                <Mail size={15} aria-hidden />
              </a>
            </div>

            {/* Newsletter */}
            <div className="mt-6">
              <p className="mb-1.5 text-xs font-semibold text-slate-700">Monthly ERP insights</p>
              <p className="mb-3 text-xs text-slate-500">No spam. Unsubscribe any time.</p>
              {/* NEWSLETTER_FORM_SLOT */}
              <div>
                <NewsletterForm />
              </div>
            </div>
          </div>

          {/* Col 2: Solutions (the six core services) */}
          <div>
            <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
              Solutions
            </h2>
            <ul className="space-y-2.5" role="list">
              {footerLinks.solutions.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-500 transition-colors hover:text-slate-900"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Company + Resources */}
          <div>
            <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
              Company
            </h2>
            <ul className="space-y-2.5" role="list">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-500 transition-colors hover:text-slate-900"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className="mb-3 mt-8 text-xs font-bold uppercase tracking-widest text-slate-400">
              Resources
            </h2>
            <ul className="space-y-2.5" role="list">
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-500 transition-colors hover:text-slate-900"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Contact */}
          <div>
            <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
              Contact
            </h2>
            <div className="space-y-5">
              {footerOffices.map((o) => (
                <div key={o.id} className="space-y-2">
                  <p className="text-xs font-semibold text-slate-700">{o.locality}, {o.countryName}</p>
                  <a
                    href={`tel:${o.phoneE164}`}
                    data-cta={`footer_call_${o.id}`}
                    className="flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-slate-900"
                  >
                    <Phone size={13} aria-hidden />
                    {o.phoneDisplay}
                  </a>
                  <a
                    href={whatsappLink(o)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cta={`footer_whatsapp_${o.id}`}
                    className="flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-slate-900"
                  >
                    <WhatsAppIcon size={13} />
                    WhatsApp {o.whatsappDisplay}
                  </a>
                </div>
              ))}
              <a
                href={`mailto:${company.primaryEmail}`}
                data-cta="footer_email"
                className="flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-slate-900"
              >
                <Mail size={13} aria-hidden />
                {company.primaryEmail}
              </a>
            </div>

            <div className="mt-8">
              <Link
                href={PRIMARY_CTA.href}
                className="btn-primary w-full justify-center text-sm"
                data-cta="footer_primary"
              >
                {PRIMARY_CTA.label}
              </Link>
              <p className="mt-2 text-center text-xs text-slate-400">{RESPONSE_PROMISE}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Trust bar */}
      <div className="border-t border-slate-100">
        <div className="container-xl py-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Trust badges */}
            <div className="flex flex-wrap items-center gap-4">
              {trustBadges.map((b) => (
                <div key={b} className="flex items-center gap-1.5">
                  <BadgeCheck size={12} className="text-slate-400" aria-hidden />
                  <span className="text-xs font-medium text-slate-500">{b}</span>
                </div>
              ))}
            </div>

            {/* Legal links */}
            <div className="flex items-center gap-5">
              <Link href="/privacy" className="text-xs text-slate-400 hover:text-slate-700 transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="text-xs text-slate-400 hover:text-slate-700 transition-colors">
                Terms
              </Link>
              <Link href="/cookies" className="text-xs text-slate-400 hover:text-slate-700 transition-colors">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-slate-100 bg-slate-50">
        <div className="container-xl py-4">
          <p className="text-center text-xs text-slate-400">
            © {year} {offices.uae.legalName} (Dubai, UAE) · {offices.india.legalName} (Bengaluru, India). All rights reserved.
          </p>
        </div>
      </div>

    </footer>
  )
}
