import Link from 'next/link'
import { company, offices } from '@/data/company'

/** Slim LP footer: both offices (NAP from data/company.ts), legal links, copyright. */
export function CampaignFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-[#131313] py-8 text-slate-400">
      <div className="container-xl flex flex-col gap-6 text-xs md:flex-row md:items-start md:justify-between">
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-10">
          {Object.values(offices).map((o) => (
            <div key={o.id}>
              <p className="font-semibold text-slate-200">{o.label}</p>
              <p className="mt-1 text-slate-400">
                <a href={`tel:${o.phoneE164}`} className="hover:text-white" data-cta="lp_call" data-cta-location="footer">
                  {o.phoneDisplay}
                </a>
                {' · '}
                <a href={`mailto:${o.email}`} className="hover:text-white" data-cta="lp_email" data-cta-location="footer">
                  {o.email}
                </a>
              </p>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2 md:items-end">
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/cookies" className="hover:text-white">Cookies</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/" className="hover:text-white">aplicatech.com</Link>
          </nav>
          <p className="text-slate-500">
            © {year} {company.brand}. Microsoft and Dynamics 365 are trademarks of the Microsoft group of companies.
          </p>
        </div>
      </div>
    </footer>
  )
}
