/*
 * LEGAL REVIEW REQUIRED before launch.
 * Drafted for India (DPDP Act 2023 + DPDP Rules 2025), UAE PDPL (Federal
 * Decree-Law 45/2021), KSA PDPL, Oman PDPL and general GCC requirements.
 * OWNER-CONFIRM: grievance officer name, privacy mailbox, processor list,
 * retention periods and the HubSpot data-centre location.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { company, offices } from '@/data/company'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How Aplica Technologies collects, uses, shares and protects personal data, and the rights you have under India, UAE, Saudi Arabia, Oman and other GCC data protection laws.',
  alternates: { canonical: '/privacy' },
}

const LAST_UPDATED = '8 December 2026'
const INDIA_CIN = 'U72900KA2015PTC078530'

const address = (o: (typeof offices)[keyof typeof offices]) =>
  [o.street, o.locality, o.region, o.postalCode, o.countryName].filter(Boolean).join(', ')

export default function PrivacyPage() {
  const privacyMail = (
    <a href={`mailto:${company.privacyEmail}`}>{company.privacyEmail}</a>
  )

  return (
    <div className="min-h-screen bg-surface pt-32 pb-24">
      <div className="container-xl max-w-3xl">
        <p className="eyebrow mb-4">Legal</p>
        <h1 className="mb-3 font-display text-4xl font-bold text-slate-900">Privacy Policy</h1>
        <p className="mb-12 text-sm text-slate-500">Last updated: {LAST_UPDATED}</p>

        <div className="prose-legal">
          <Section title="1. Who we are">
            <p>
              This policy explains how {company.brand} (&quot;Aplica&quot;, &quot;we&quot;, &quot;us&quot;) handles personal
              data collected through this website and in the course of our business. The following
              companies are responsible for your personal data (as &quot;controller&quot; or, under India&apos;s
              DPDP Act, &quot;data fiduciary&quot;):
            </p>
            <ul>
              <li>
                <strong>{offices.india.legalName}</strong> (CIN {INDIA_CIN}), {address(offices.india)}, for
                visitors, prospects and clients in India.
              </li>
              <li>
                <strong>{offices.uae.legalName}</strong>, {address(offices.uae)}, for visitors, prospects and
                clients in the United Arab Emirates, Saudi Arabia, Qatar, Oman, Kuwait, Bahrain and
                elsewhere.
              </li>
            </ul>
            <p>Both companies may access shared systems (for example our CRM) to respond to you and deliver our services.</p>
          </Section>

          <Section title="2. Personal data we collect">
            <ul>
              <li>
                <strong>Contact and business details</strong>: name, work email, phone number, company,
                job title and country, when you fill in a form, book a meeting, subscribe to our
                newsletter or contact us by email, phone or WhatsApp.
              </li>
              <li>
                <strong>Enquiry details</strong>: the products or services you are interested in, your
                current ERP system, company size, project timeline and any message you send.
              </li>
              <li>
                <strong>Download and subscription data</strong>: which guides or templates you request and
                your communication preferences.
              </li>
              <li>
                <strong>Technical and usage data</strong>: IP address, browser and device type, pages
                viewed, referring website, and campaign information such as UTM parameters and
                advertising click identifiers (for example Google, Microsoft and LinkedIn click IDs),
                collected through cookies and similar technologies as described in our{' '}
                <Link href="/cookies">Cookie Policy</Link>.
              </li>
              <li>
                <strong>Client and supplier data</strong>: contact details of people we work with under a
                contract, and records needed to manage that relationship.
              </li>
            </ul>
            <p>We do not ask for sensitive personal data through this website. Please do not send it to us.</p>
          </Section>

          <Section title="3. How we use your data and why">
            <ul>
              <li>To respond to your enquiry, schedule calls and prepare proposals (your request, and steps before entering into a contract).</li>
              <li>To send you the resources you ask for and, if you opt in, newsletters and marketing about our services (your consent).</li>
              <li>To understand how our website and campaigns perform, and to measure and improve our advertising (your consent where the law requires it, otherwise our legitimate interest in running and improving our business).</li>
              <li>To protect our website against spam and abuse (our legitimate interest, and security).</li>
              <li>To deliver contracted services and meet legal, tax and accounting obligations (contract and legal obligation).</li>
            </ul>
            <p>
              In India we process personal data on the basis of your consent or for the legitimate uses
              permitted by the Digital Personal Data Protection Act, 2023. Where we rely on consent, you
              can withdraw it at any time as easily as you gave it; this does not affect processing
              that took place before withdrawal.
            </p>
          </Section>

          <Section title="4. Marketing communications">
            <p>
              We send marketing emails only where you have opted in, or where local law otherwise
              allows it. In Saudi Arabia, Oman and Qatar we rely on your prior, explicit consent. Every
              marketing email includes an unsubscribe link, and you can also opt out by writing to{' '}
              {privacyMail}.
            </p>
          </Section>

          <Section title="5. Who we share data with">
            <p>We do not sell personal data. We share it only with service providers that process it on our behalf, under contract:</p>
            <ul>
              <li><strong>HubSpot</strong>: CRM, forms, email and meeting scheduling. Our HubSpot account is hosted in HubSpot&apos;s EU data centre (Germany).</li>
              <li><strong>Google</strong>: Google Tag Manager, Google Analytics and Google Ads (measurement and advertising).</li>
              <li><strong>LinkedIn</strong>: LinkedIn Insight Tag and Lead Gen Forms (measurement and advertising).</li>
              <li><strong>Microsoft</strong>: Microsoft Clarity (website analytics) and Microsoft Advertising.</li>
              <li><strong>Cloudflare</strong>: Turnstile, to protect our forms from spam and bots.</li>
              <li><strong>Contentful</strong>: the content platform behind some of our pages.</li>
              <li>Our website hosting, email and IT service providers.</li>
            </ul>
            <p>
              We may also disclose data where required by law, to protect our legal rights, or as part
              of a reorganisation of our business. Microsoft is a technology partner; we share client
              information with Microsoft only where needed for licensing or support you have asked for.
            </p>
          </Section>

          <Section title="6. International transfers">
            <p>
              Our team works from the UAE and India, and our service providers store data in other
              countries, including Germany and the United States. Where we transfer personal data
              across borders, we do so as permitted by the applicable law, using contractual
              safeguards with our providers.
            </p>
            <p>
              If you are in Oman, Oman&apos;s Personal Data Protection Law requires your express consent to
              transfer your personal data outside Oman. We ask for this consent when you submit a form;
              if you do not give it, please contact us by phone instead. Transfers of data from Saudi
              Arabia follow the conditions of the Saudi Personal Data Protection Law and its
              regulations.
            </p>
          </Section>

          <Section title="7. How long we keep data">
            <ul>
              <li>Enquiry, lead and newsletter data: up to 3 years after our last interaction with you, unless you ask us to delete it sooner.</li>
              <li>Client and contract records: for the period required by tax, accounting and company law in the UAE or India.</li>
              <li>Website analytics data: up to 14 months in Google Analytics.</li>
              <li>Cookies: for the periods listed in our <Link href="/cookies">Cookie Policy</Link>.</li>
            </ul>
            <p>When data is no longer needed, we delete or anonymise it.</p>
          </Section>

          <Section title="8. Security">
            <p>
              We use reasonable technical and organisational measures to protect personal data,
              including access controls, encryption in transit and vetted service providers. No
              internet transmission is completely secure. If a personal data breach affects you, we
              will notify you and the relevant authority where the law requires it.
            </p>
          </Section>

          <Section title="9. Your rights">
            <p>Depending on where you live, you have some or all of these rights:</p>
            <ul>
              <li>to know what personal data we hold about you and how we use it, and to receive a copy;</li>
              <li>to correct, complete or update your data;</li>
              <li>to have your data erased;</li>
              <li>to withdraw consent and to object to marketing at any time;</li>
              <li>to restrict or object to certain processing;</li>
              <li>in India, to nominate another person to exercise your rights in the event of your death or incapacity, and to have your grievances addressed.</li>
            </ul>
            <p>
              To exercise any right, email {privacyMail}. We may need to verify your identity, and we
              will respond within the time required by the applicable law.
            </p>
            <p>
              If you are not satisfied with our response, you can complain to the relevant authority:
              in India, the Data Protection Board of India (after first contacting our grievance
              officer); in Saudi Arabia, the Saudi Data and AI Authority (SDAIA); in the UAE, the UAE
              Data Office; in Oman, the Ministry of Transport, Communications and Information
              Technology; or the data protection authority in your country.
            </p>
          </Section>

          <Section title="10. Grievance officer">
            <p>
              For any privacy question, complaint or request, contact our Grievance Officer at{' '}
              {privacyMail}, or write to {offices.india.legalName}, {address(offices.india)}.
            </p>
          </Section>

          <Section title="11. Children">
            <p>
              This website is intended for business users. It is not directed at anyone under 18, and
              we do not knowingly collect their personal data.
            </p>
          </Section>

          <Section title="12. Changes to this policy">
            <p>
              We may update this policy from time to time. We will post the new version here with a
              revised date and, where the change is significant, tell you by email or on the website.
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
