/*
 * LEGAL REVIEW REQUIRED before launch.
 * Governing law is split by customer location: India (Bengaluru courts) for
 * Indian users, UAE (Dubai courts) for everyone else. Counsel should confirm
 * onshore Dubai courts vs DIFC, and the USD liability cap.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { company, offices } from '@/data/company'

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'Terms governing use of the Aplica Technologies website.',
  alternates: { canonical: '/terms' },
}

const LAST_UPDATED = '8 December 2026'

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-surface pt-32 pb-24">
      <div className="container-xl max-w-3xl">
        <p className="eyebrow mb-4">Legal</p>
        <h1 className="mb-3 font-display text-4xl font-bold text-slate-900">Terms of Use</h1>
        <p className="mb-12 text-sm text-slate-500">Last updated: {LAST_UPDATED}</p>

        <div className="prose-legal">
          <Section title="1. About these terms">
            <p>
              These terms govern your use of this website (the &quot;Site&quot;), operated by{' '}
              {offices.uae.legalName} (Dubai, UAE) and {offices.india.legalName} (Bengaluru, India),
              together &quot;{company.shortName}&quot;, &quot;we&quot; or &quot;us&quot;. By using the Site you agree to these terms.
              If you do not agree, please do not use the Site.
            </p>
            <p>
              Our consulting, implementation, licensing and support services are provided only under
              a separate written agreement. If that agreement conflicts with these terms, the
              agreement applies.
            </p>
          </Section>

          <Section title="2. Using the Site">
            <p>You may use the Site for lawful business purposes only. You must not:</p>
            <ul>
              <li>try to gain unauthorised access to the Site, its servers or connected systems;</li>
              <li>send spam, malicious code or automated submissions through our forms;</li>
              <li>copy, republish or create derivative works from Site content without our written permission, except for personal reference.</li>
            </ul>
          </Section>

          <Section title="3. Information on the Site">
            <p>
              Content on the Site, including guides, prices, regulatory dates and examples, is general
              information and not professional, tax or legal advice. Prices and rates are indicative
              and may change; Microsoft licence prices are set by Microsoft. Regulatory requirements
              such as VAT, e-invoicing and GST rules change often, so please confirm them for your
              business before acting. A binding quote is only given in a signed proposal.
            </p>
          </Section>

          <Section title="4. Intellectual property">
            <p>
              The Site and its content (text, graphics, logos and code) belong to {company.brand} or its
              licensors. Microsoft, Dynamics 365, Business Central, Power BI, Azure and related names
              and logos are trademarks of the Microsoft group of companies. Other names and logos
              belong to their respective owners and are used for identification only.
            </p>
          </Section>

          <Section title="5. Disclaimer">
            <p>
              The Site is provided &quot;as is&quot; and &quot;as available&quot;. To the extent permitted by law, we
              make no warranties about its accuracy, completeness, availability or fitness for a
              particular purpose, and we do not warrant that it will be uninterrupted or error-free.
            </p>
          </Section>

          <Section title="6. Limitation of liability">
            <p>
              To the extent permitted by law, we are not liable for any indirect, incidental, special
              or consequential loss, or for loss of profit, revenue, data or business, arising from
              your use of the Site. Our total liability for any claim arising from the Site or these
              terms is limited to USD 100. Nothing in these terms limits liability that cannot be
              limited by law.
            </p>
          </Section>

          <Section title="7. Third-party links">
            <p>
              The Site may link to third-party websites and services. We are not responsible for their
              content or practices; please review their own terms and privacy policies.
            </p>
          </Section>

          <Section title="8. Privacy and cookies">
            <p>
              Our <Link href="/privacy">Privacy Policy</Link> and <Link href="/cookies">Cookie Policy</Link>{' '}
              explain how we handle personal data and cookies.
            </p>
          </Section>

          <Section title="9. Governing law and jurisdiction">
            <ul>
              <li>
                If you are located in India, these terms are governed by the laws of India, and the
                courts at Bengaluru, Karnataka have exclusive jurisdiction.
              </li>
              <li>
                If you are located anywhere else, these terms are governed by the laws of the Emirate
                of Dubai and the federal laws of the United Arab Emirates, and the courts of Dubai have
                exclusive jurisdiction.
              </li>
            </ul>
          </Section>

          <Section title="10. Changes to these terms">
            <p>
              We may update these terms at any time by posting a new version here with a revised date.
              Your continued use of the Site after a change means you accept the updated terms.
            </p>
          </Section>

          <Section title="11. Contact">
            <p>
              For questions about these terms, email{' '}
              <a href={`mailto:${company.primaryEmail}`}>{company.primaryEmail}</a>.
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
