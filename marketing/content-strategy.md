# Content strategy: aplicatech.com (GCC + India, Dynamics 365 ERP)

Owner: Marketing. Last reviewed: 11 Dec 2026. Companion documents: `sales-playbook.md` (what happens after a lead arrives), `measurement-plan.md` (events), `paid-media-plan.md` and `campaign-registry.csv` (campaigns), `hubspot-setup.md` (lifecycle and properties).

**The goal of the site:** turn businesses that are looking for a Dynamics 365 ERP partner in the GCC or India into booked consultations, then into sales. Every page has one job, every page ends with a way to act on it, and every claim can be proved.

---

## 1. Audience

### 1.1 Who buys
Companies with roughly 20 to 2,000 employees in the UAE, Saudi Arabia (first), Qatar, Oman, Kuwait, Bahrain and India. They are usually distributors, manufacturers, property and construction groups, and services and holding companies. A typical buying group has 3 to 5 people, and the finance lead or the owner usually has the final say.

| Persona | What they care about | Typical triggers | What they need to see | Objections to answer |
|---|---|---|---|---|
| **CFO / Finance Director** | Close speed, control, compliance, consolidated reporting, total cost | E-invoicing deadline (UAE 2027, ZATCA, India GST IRP), Corporate Tax, audit findings, new entities, month-end in Excel | Compliance proof (PINT-AE, ZATCA Phase 2, GST), cost drivers and pricing logic, finance case studies | "How much will it really cost?" "Will we hit the deadline?" |
| **IT Head / CIO** | Risk, integrations, data migration, support, security | NAV/GP/AX end of support, failing on-prem servers, a stalled implementation, integration sprawl | Upgrade path, migration method, integration list, AMC and response times, certified team | "Will the data migrate cleanly?" "Who supports us after go-live?" |
| **Owner / MD / GM** | Growth, visibility, partner reliability | Outgrown Tally, QuickBooks, Sage or Zoho; adding a new branch or country; losing control as the company grows | Outcomes, similar companies, local presence, years in business, references | "Are you big enough and local enough?" "Who else like us uses you?" |
| **Operations / Supply-chain head** | Stock accuracy, planning, warehouse, production | Stock-outs, MRP in spreadsheets, a new warehouse, van sales | Industry fit (distribution, manufacturing), MRP and warehouse case studies | "Will it fit how we work?" "How long will my team be disrupted?" |

### 1.2 Triggers we build content and campaigns around
1. **Outgrown entry-level accounting** (Tally, QuickBooks, Sage, Zoho, Excel): the move to Business Central. This is the biggest group in India and a large one in the GCC.
2. **Legacy Dynamics end of life:**
   - NAV 2018 extended support ends **11 Jan 2028**
   - GP support ends **31 Dec 2029** (security updates to 30 Apr 2031)
   - AX 2012 R3 has been out of support since **Jan 2023**
3. **E-invoicing and tax:**
   - **UAE e-invoicing:** AED 50M+ goes live on 1 Jan 2027 (a rescue and hypercare message). Businesses under AED 50M must appoint an ASP by **31 Mar 2027** and go live on **1 Jul 2027**. This is the lead campaign.
   - **UAE Corporate Tax readiness**
   - **KSA ZATCA Phase 2:** aim at existing ERP users, not Wave 25 micro-businesses
   - **Oman Fawtara:** 1 Apr 2027 for OMR 5M+, 1 Oct 2027 for everyone else
   - **India GST e-invoicing:** the IRP 30-day reporting rule
4. **Multi-entity growth:** a new company, branch or country, intercompany work and consolidation.
5. **Failed or stalled implementation:** rescue and recovery.
6. **Copilot and AI agents in Business Central and F&O:** curiosity for now, but a strong reason to "move to the cloud version". Use it as a secondary hook, never the headline promise.

### 1.3 Buyer journey mapped to content

| Stage | Visitor question | Content that answers it | Conversion we ask for |
|---|---|---|---|
| **Problem-aware** | "Our system can't keep up / we have a deadline." | Insights articles (e-invoicing explainers, NAV end-of-support, signs you've outgrown Tally), LinkedIn posts | Newsletter, lead-magnet download (cost guide, checklist) |
| **Solution-aware** | "Is Dynamics 365 right for us? BC or F&O? What does it cost?" | `/solutions`, `/industries`, comparison and cost articles, cost guide | Lead magnet → nurture; **Book a free consultation** |
| **Partner selection** | "Can Aplica do this for a company like ours, here?" | `/case-studies`, testimonials, `/about` (timeline, offices, credentials), `/contact` FAQ | **Book a free consultation**, WhatsApp |
| **Proposal** | "Exact scope, price, plan?" | Sales-led: scoping workshop, fixed-scope proposal, references (see `sales-playbook.md`) | Scoping workshop → signed SOW |

---

## 2. Site hierarchy: one job per page

URLs must not change, because redirects (`lib/redirects.json`), ads and SEO depend on them. Anchors listed here are link targets and must stay.

| Page | Its one job | Must contain | Ends with |
|---|---|---|---|
| `/` Home | Tell a D365 buyer in 5 seconds that we are the right partner for them, then route them to a consultation | 5 sections (see §2.1) | Contact form (`#contact`) |
| `/solutions` | Explain the 6 core services so a solution-aware buyer can pick their route | One block per service (`#business-central`, `#finance-operations`, `#crm-automation`, `#integration-migration`, `#e-invoicing`, `#support`), how we deliver (`#implementation`), related capabilities. Legacy anchors (`#smb`, `#supply-chain`, `#power-bi`, `#power-bi-analytics`, `#power-apps`, `#web-development`) stay. | Conversion block |
| `/industries` | Show industry fit and the IP behind it (E-Property 365, E-Construct 365) | One block per industry (`#construction`, `#real-estate`, `#distribution`, `#manufacturing`, `#ecommerce`, `#financial-services`), linked to relevant case studies | Conversion block |
| `/case-studies` + `/case-studies/[slug]` | Prove it, with companies like theirs in markets like theirs | Challenge, solution and results with verified metrics only, the related service, the client quote | Conversion block |
| `/insights` + `/insights/[slug]` | Win search and nurture early-stage buyers | Articles; **free guides in `#resources`** (the only place on the site that lists all lead magnets); cost-guide form on every article | Lead magnet (tertiary) + primary CTA |
| `/about` | Remove "can we trust them?" doubts | Who we are, owner-confirmed timeline (2006–2024), stats, offices (`#offices`), partners (`#partners`) | Conversion block |
| `/contact` | Convert | Form (`#form`; `#book` is kept for old links), direct lines per office, what happens next, FAQ with FAQPage schema (`#faq`) | — (it is the conversion) |
| `/thank-you/[type]` | Turn a lead into a meeting | Next steps: book a call, WhatsApp, case studies | Meeting booking |
| `/hire`, `/hire/[role]` | Careers and staff augmentation | Out of the primary nav, linked from the footer only | Apply / consultation |
| `/lp/[slug]` (Contentful) | Convert one paid campaign | One offer, one form, minimal chrome | Campaign form |
| Legal pages | Compliance | — | — |

**Phase 2 (planned, not built):** `/solutions/[slug]` pillar pages and country hubs on the live slugs (`/uae`, `/saudi-arabia`, `/qatar`, `/oman`, `/kuwait`, `/bahrain`, `/india`). When they exist, repoint the homepage service cards and the Services menu from `/solutions#…` to them.

### 2.1 Homepage (5 sections, never more than 6)
1. **Hero:**
   - one headline and one subhead of 25 words or fewer
   - primary CTA and WhatsApp
   - three proof chips from `data/company.ts` (years, projects, consultants)
2. **Trust strip:** client names plus three credentials (Microsoft CSP, Microsoft AI Cloud Partner, 18+ years). One compact band.
3. **Services (`#services`):** six one-line cards (BC, F&O, CRM, upgrades, e-invoicing, support) and one row of industry chips.
4. **Proof (`#case-studies`):** two case studies (one GCC, one India) and one testimonial.
5. **Final CTA (`#contact`):**
   - form
   - phone and WhatsApp per office
   - a "Not ready? Get the cost guide" link to `/insights#resources`

**Removed on purpose:**
- the separate "Why Aplica" section (its proof now sits in the hero and trust strip)
- the resources grid (moved to `/insights#resources`)
- the FAQ list and its FAQPage JSON-LD (they live on `/contact`)

### 2.2 Navigation
- **Primary nav (5 items):** Services · Industries · Case studies · Insights · About.
- **Header actions:** WhatsApp (secondary) and **one primary button: "Book a free consultation" → `/contact#form`**.
- **Services menu:** the six core services plus "All services". Long lists of related capabilities (Power BI, Power Apps, web development) stay on `/solutions`, not in the menu.
- **Footer:**
  - Solutions (the 6 core services)
  - Company (About, Case studies, Industries, Contact, Careers, Hire D365 consultants)
  - Resources (Insights, Free guides, FAQ)
  - Contacts per office
  - Newsletter
  - Legal row

---

## 3. CTA hierarchy (use the same wording everywhere)

| Level | Label (exact) | Destination | When |
|---|---|---|---|
| **Primary** | **Book a free consultation** | `#contact` on the homepage (on-page form); `/contact#form` everywhere else; a campaign LP uses its own form | Every page: header, hero, end-of-page block |
| **Secondary** | **Chat on WhatsApp** | `wa.me` link: the GCC number by default, the India number in India contexts | Next to the primary CTA; first contact channel in the GCC |
| **Tertiary** | **Get the free cost guide** (or the named guide) | `/insights#resources`, or the inline form on articles | Visitors who are not ready; under the primary CTA |

**Why "Book a free consultation":**
- It names the first step of the offer ladder (a free 30-minute consultation; see the playbook).
- It is low-commitment and specific, and it is already the hero and ad wording.
- "Free ERP assessment" implies a deliverable we only give after qualification, so it is kept for campaign LPs where the offer is a defined assessment.

**Other rules:**
- **Form submit button:** "Request my free consultation".
- **Booking link (HubSpot Meetings):** "Book a 30-minute call". It sits inside the form block and on thank-you pages only, not as a competing primary CTA.
- **Response-time promise (public, identical everywhere):** "We reply within one business day." The internal target is faster: 1 business hour (see the playbook).
- **Analytics:** every CTA carries `data-cta="<location>_<action>"` in snake_case, for example `header_primary`, `hero_whatsapp`, `solutions_final_primary`. The delegated listener in `components/analytics/InteractionTracker.tsx` turns these into `cta_click` events.

---

## 4. Page-level content rules
1. **Above the fold:** what we do, for whom and where (D365 ERP, GCC and India), plus the primary CTA. No slogans without a noun ("Deep expertise." alone is not enough).
2. **Proof near every CTA:** a stat chip, a client name, or a quote within one scroll of the button.
3. **At most 3 bullets per block,** one idea per paragraph, and paragraphs of 3 lines or less. Use headings a scanner can read on their own.
4. **One primary CTA per screen.** Do not put two blue buttons side by side; the secondary is a ghost button or a link.
5. **Every page ends with a conversion block:** heading, one line of copy, primary and WhatsApp buttons, and the response-time promise.
6. **Internal links:** solution → relevant case study → contact. Case study → the service it used → contact. Industry → case studies.
7. **Claims:**
   - Only numbers from `data/company.ts` (18+ years since 2006, 200+ projects, 15+ countries, 100+ consultants, 98% retention) or from a client source document.
   - Never claim "Solutions Partner" while `credentials.solutionsPartnerVerified` is false.
   - No "guaranteed", "zero risk" or "100%" unless a source document says so.
8. **Money:** USD, AED, SAR and INR only. Only quote Microsoft list prices with their effective date.
9. **Language:** plain, professional B2B English. Write Dynamics 365 in full at first mention on each page, D365 after that.
10. **Schema:** FAQPage only where the FAQs are visible (currently `/contact` and `/solutions`). Article schema on insights and case studies. LocalBusiness on `/contact`.

---

## 5. Evergreen pages vs campaign landing pages

| Put it on an evergreen page (code, `data/*`) | Put it on a campaign LP (Contentful `/lp/[slug]`) |
|---|---|
| Services, industries, case studies, about, contact | Offers with a deadline or a narrow audience (UAE e-invoicing 2027, NAV 2018 end of support, Tally → BC India) |
| Content that should rank organically and change rarely | Paid traffic. **noindex by default**; one offer and one form |
| The general "Book a free consultation" offer | Specific offers: readiness review, migration assessment, fixed-scope quick-start |
| The site header, footer and nav | Minimal chrome: logo, regional phone and WhatsApp, sticky CTA |

**Further rules:**
- A campaign that proves itself (CVR of 4% or more, an MQL rate above the average, sustained for 60 days) earns an evergreen version later: an insight article plus a solution section.
- An LP's `campaignId` must equal the `utm_campaign` value, the HubSpot Campaign and the Ads campaign (see `campaign-registry.csv`).
- **Contentful Free plan budget:** 25 content types, 2 locales, 100K API calls a month. Keep evergreen content in code and use Contentful only for campaign pages and their blocks. The site is built statically and rebuilt by a Contentful publish webhook → Netlify build hook, so page views do not use API calls.

---

## 6. Content calendar: next 3 months (Jan–Mar 2027)

Cadence: 2 insight articles a month, 1 LinkedIn carousel a week, 1 newsletter a month (first Tuesday), 1 webinar in the quarter. Every article ends with the primary CTA and one lead-magnet form.

| Month | Theme | Articles | Campaign LP / offer | Notes |
|---|---|---|---|---|
| **Dec 2026 (rest)** | GITEX follow-up; e-invoicing go-live | "UAE e-invoicing went live on 1 Jan for AED 50M+: what to do if you are not ready" | Rescue variant of `uae-e-invoicing-dynamics-365` | Follow up GITEX contacts within 5 working days. Gulf businesses slow down in the last week of December. |
| **Jan 2027** | **NAV 2018: 12 months to end of support (11 Jan 2028)**; UAE e-invoicing for businesses under AED 50M | 1) "NAV 2018 support ends in 12 months: your upgrade plan to Business Central"; 2) "UAE e-invoicing for businesses under AED 50M: the 31 March ASP deadline explained" | `nav-gp-to-business-central` (migration assessment); `uae-e-invoicing-dynamics-365` (readiness review) | LinkedIn: weekly countdown posts. Newsletter: "2027 compliance calendar for GCC and India". |
| **Feb 2027** | India: Tally → Business Central before the new financial year (1 Apr); Copilot and agents in BC | 1) "Moving from Tally to Business Central for the new financial year: timeline and GST e-invoicing"; 2) "Copilot and AI agents in Business Central: what is useful today for finance teams" | `business-central-partner-india` (Tally → BC consultation) | **Ramadan is expected around 8 Feb – 9 Mar 2027.** Lighter, planning-focused GCC content, no hard deadlines pushed, and evening-friendly WhatsApp follow-up. Weight spend towards India. |
| **Mar 2027** | **UAE ASP appointment deadline (31 Mar)**; Oman Fawtara (1 Apr for OMR 5M+); ZATCA for existing ERP users; GP → BC | 1) "Last call: choosing an e-invoicing ASP and making Dynamics 365 ready by 1 July"; 2) "Dynamics GP to Business Central: a planning guide (support ends 2029)" | E-invoicing LP (urgency); webinar: "E-invoicing in Dynamics 365 for UAE, KSA and Oman" | After 31 Mar, change the UAE message from "appoint an ASP" to "go live by 1 July". |

**Evergreen backlog (fill gaps):**
- Business Central vs Finance & Operations
- Dynamics 365 cost in AED, SAR and INR (cost drivers, no invented price ranges)
- AX 2012 → F&O
- Odoo vs Business Central
- Signs your ERP implementation is failing (rescue)
- Multi-entity consolidation in BC
- WPS payroll and gratuity

---

## 7. KPIs by page type (review monthly; set the day-30 rules in `reporting/day-30-decision-rules.md`)

| Page type | Primary KPI | Secondary KPIs | Healthy range (initial targets, revise at day 60) |
|---|---|---|---|
| Home | Primary-CTA click rate (`cta_click` on `hero_primary`, `header_primary`) | `form_start` rate on `#contact`, WhatsApp clicks, engaged-session rate | CTA click rate ≥ 5% of sessions; engaged sessions ≥ 55% |
| Solutions / Industries | Lead CVR (`generate_lead` / sessions) | CTA click rate, scroll to the services blocks, clicks to case studies | Lead CVR ≥ 1.5% |
| Case studies | Assisted conversions (seen before a lead) | CTA click rate, clicks to the related service | Case studies appear in ≥ 30% of converting paths |
| Insights | Organic entrances by country | Lead-magnet CVR, newsletter sign-ups, clicks to solutions | Lead-magnet CVR ≥ 2% of article sessions |
| Contact | Form completion (`generate_lead` / `form_start`) | `form_error` rate, WhatsApp and call clicks | Completion ≥ 40%; errors < 10% |
| Campaign LP | LP CVR | MQL rate, cost per SQL (from day 60), junk rate | CVR ≥ 4%; junk < 20% |
| Thank-you | Meeting booked (`book_meeting`) | WhatsApp clicks | ≥ 25% of contact leads book a meeting |
| Whole site | **SQLs per month by market and source** | Lead → MQL → SQL rates, speed to lead (see the playbook) | Set the baseline in month 1 |

---

## 8. Governance
- **Single sources of truth:**
  - `data/company.ts` for contact details, addresses, stats and credentials
  - `data/caseStudies.ts` and `data/testimonials.ts` for proof (client consent is required)
  - `lib/schema.ts` for FAQs
- **New claim checklist:** is there a source? Is it current? Does the client consent? Is it in the right currency? Does it avoid absolutes?
- **Quarterly review:**
  - Prune pages with no entrances and no assists.
  - Refresh deadline copy (e-invoicing dates change after each milestone).
  - Rotate featured case studies, putting a GCC one first once it is documented.
