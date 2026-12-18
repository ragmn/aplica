import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Mail, Phone, BadgeCheck } from 'lucide-react'
import { footerLinks, PRIMARY_CTA, RESPONSE_PROMISE } from '@/data/navigation'
import { servicePillars, shortServiceName } from '@/data/services'
import { company, offices, credentials, whatsappLink } from '@/data/company'
import { NewsletterForm } from '@/components/common/NewsletterForm'
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon'
import { GeoWhatsAppLink } from '@/components/common/GeoWhatsAppLink'

// Only claims we can evidence. The Solutions Partner designation is shown only
// once verified in Partner Center (data/company.ts credentials).
const trustBadges = [
  ...(credentials.solutionsPartnerVerified ? [credentials.solutionsPartnerLabel] : []),
  ...(credentials.cspPartner ? ['Microsoft Cloud Solution Provider (CSP)'] : []),
  ...(credentials.aiCloudPartner ? ['Microsoft AI Cloud Partner'] : []),
  'Offices in Dubai and Bengaluru',
]

const footerOffices = [offices.uae, offices.india]

const socialClass =
  'flex h-10 w-10 items-center justify-center rounded-full text-white/50 ring-1 ring-white/10 transition-colors hover:bg-brand-600 hover:text-white hover:ring-brand-600'

const linkClass = 'text-sm text-white/55 transition-colors hover:text-white'
const headingClass = 'mb-5 text-xs font-bold uppercase tracking-[0.18em] text-white/35'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden bg-[#060607]" role="contentinfo">
      <div
        className="absolute inset-x-0 top-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(225,29,42,0.7), transparent)' }}
        aria-hidden
      />

      {/* CTA band */}
      <div className="container-xl pt-16 md:pt-20">
        <div className="flex flex-col gap-8 border-b border-white/[0.07] pb-14 md:flex-row md:items-end md:justify-between">
          <div>
            <Link href="/" aria-label={`${company.brand} homepage`} className="inline-block">
              <Image
                src="/logo.png"
                alt={company.brand}
                width={1486}
                height={567}
                className="h-14 w-auto md:h-16"
              />
            </Link>
            <p className="mt-5 max-w-md font-display text-2xl font-bold leading-snug tracking-tight text-white md:text-3xl">
              Your Dynamics 365 partner across the <span className="text-brand-500">GCC and India</span>.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            <Link href={PRIMARY_CTA.href} className="btn-primary px-8 py-4" data-cta="footer_primary">
              {PRIMARY_CTA.label}
              <ArrowRight size={15} aria-hidden />
            </Link>
            <p className="text-xs text-white/40">{RESPONSE_PROMISE}</p>
          </div>
        </div>
      </div>

      {/* Main footer grid */}
      <div className="container-xl py-14">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.2fr]">
          {/* Brand + newsletter */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <p className="max-w-xs text-sm leading-relaxed text-white/50">
              Microsoft Dynamics 365 implementation, payroll, e-invoicing, Power Platform, Azure and AMC, delivered
              by our own team.
            </p>

            <div className="mt-6 flex items-center gap-2">
              <a href={company.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="Follow Aplica on LinkedIn" data-cta="footer_linkedin" className={socialClass}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>
              </a>
              <a href={company.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Follow Aplica on Facebook" data-cta="footer_facebook" className={socialClass}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg>
              </a>
              <GeoWhatsAppLink aria-label="Chat with Aplica on WhatsApp" data-cta="footer_whatsapp_icon" className={socialClass}>
                <WhatsAppIcon size={15} />
              </GeoWhatsAppLink>
              <a href={`mailto:${company.primaryEmail}`} aria-label="Email Aplica" data-cta="footer_email_icon" className={socialClass}>
                <Mail size={15} aria-hidden />
              </a>
            </div>

            <div className="mt-8 max-w-sm">
              <p className="mb-1 text-xs font-semibold text-white/80">Monthly ERP insights</p>
              <p className="mb-3 text-xs text-white/40">No spam. Unsubscribe any time.</p>
              {/* NEWSLETTER_FORM_SLOT */}
              <NewsletterForm />
            </div>
          </div>

          {/* Services by pillar (first three pillars keep the column short) */}
          <div>
            <h2 className={headingClass}>Services</h2>
            <ul className="space-y-3" role="list">
              {footerLinks.solutions.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className={headingClass}>Cloud, data &amp; AI</h2>
            <ul className="space-y-3" role="list">
              {servicePillars
                .filter((p) => p.id === 'cloud-ai' || p.id === 'compliance' || p.id === 'customer')
                .flatMap((p) => p.serviceIds)
                .filter((id) => !footerLinks.solutions.some((l) => l.href.endsWith(`#${id}`)))
                .map((id) => (
                  <li key={id}>
                    <Link href={`/solutions#${id}`} className={linkClass}>
                      {shortServiceName(id)}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>

          <div>
            <h2 className={headingClass}>Company</h2>
            <ul className="space-y-3" role="list">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className={`${headingClass} mt-9`}>Resources</h2>
            <ul className="space-y-3" role="list">
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 md:col-span-1">
            <h2 className={headingClass}>Contact</h2>
            <div className="space-y-6">
              {footerOffices.map((o) => (
                <div key={o.id} className="space-y-2">
                  <p className="text-sm font-semibold text-white/85">
                    {o.locality}, {o.countryName}
                  </p>
                  <a href={`tel:${o.phoneE164}`} data-cta={`footer_call_${o.id}`} className={`flex items-center gap-2 ${linkClass}`}>
                    <Phone size={13} className="text-brand-500" aria-hidden />
                    {o.phoneDisplay}
                  </a>
                  <a
                    href={whatsappLink(o)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cta={`footer_whatsapp_${o.id}`}
                    className={`flex items-center gap-2 ${linkClass}`}
                  >
                    <WhatsAppIcon size={13} />
                    WhatsApp {o.whatsappDisplay}
                  </a>
                </div>
              ))}
              <a href={`mailto:${company.primaryEmail}`} data-cta="footer_email" className={`flex items-center gap-2 ${linkClass}`}>
                <Mail size={13} className="text-brand-500" aria-hidden />
                {company.primaryEmail}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Trust + legal */}
      <div className="border-t border-white/[0.07]">
        <div className="container-xl flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {trustBadges.map((b) => (
              <div key={b} className="flex items-center gap-1.5">
                <BadgeCheck size={13} className="text-brand-500" aria-hidden />
                <span className="text-xs font-medium text-white/50">{b}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="text-xs text-white/40 transition-colors hover:text-white">Privacy</Link>
            <Link href="/terms" className="text-xs text-white/40 transition-colors hover:text-white">Terms</Link>
            <Link href="/cookies" className="text-xs text-white/40 transition-colors hover:text-white">Cookies</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/[0.05]">
        <div className="container-xl py-5">
          <p className="text-center text-xs text-white/30">
            © {year} {offices.uae.legalName} (Dubai, UAE) · {offices.india.legalName} (Bengaluru, India). All rights reserved.
          </p>
        </div>
      </div>

      {/* Oversized wordmark */}
      <p
        className="pointer-events-none select-none pb-2 text-center font-display font-extrabold leading-none tracking-tighter text-white/[0.025]"
        style={{ fontSize: 'clamp(5rem, 22vw, 20rem)' }}
        aria-hidden
      >
        APLICA
      </p>
    </footer>
  )
}
