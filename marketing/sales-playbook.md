# Sales playbook: turning website and campaign leads into Dynamics 365 deals

Owner: Sales lead, GCC desk + India desk (OWNER-CONFIRM names). Last reviewed: 11 Dec 2026.
Read with:
- `content-strategy.md`: what the site promises and which content to send
- `hubspot-setup.md`: properties, lifecycle and routing
- `measurement-plan.md`
- `reporting/day-30-decision-rules.md`

**The rule:** marketing produces conversations, and sales turns them into scoped, fixed-price projects. Every lead gets a fast, personal first response, a clear next step and a recorded outcome. "No response" and "lost" are outcomes too, and they must be recorded.

---

## 1. What the website promises (sales must deliver all of this)

| Public promise (site copy) | Internal standard behind it |
|---|---|
| "We reply within one business day." | First personal contact within **1 business hour** during office hours (Dubai Mon–Fri 9:30–18:00 GST; Bengaluru Mon–Fri 9:30–18:00 IST). Leads that arrive after hours get contact by 11:00 the next business day. |
| "Book a free consultation" (a free 30-minute call) | A senior consultant or pre-sales lead runs it, not a junior SDR. The visitor is never asked to pay for it. |
| "A scoping workshop, then a fixed-scope, fixed-price proposal" | No open-ended time-and-materials quotes for implementations. The proposal states scope, phases, price and assumptions. |
| WhatsApp numbers on every page | WhatsApp is monitored during office hours by the desk owner, using WhatsApp Business with labels that match HubSpot lead status. |
| Prices quoted in USD, AED, SAR or INR | The proposal uses the client's currency. VAT or GST is shown separately. |
| Microsoft credentials shown | Only CSP and AI Cloud Partner. **Never say "Solutions Partner"** until `credentials.solutionsPartnerVerified` is true in `data/company.ts`. |

If a promise can't be kept (holidays, Ramadan hours, team capacity), change the site copy through marketing. Do not quietly miss it.

---

## 2. Lead lifecycle

| Stage | Entry criteria | Exit criteria (to move on) | Owner | Time limit |
|---|---|---|---|---|
| **Lead** | Any form submission, WhatsApp chat, call, LinkedIn Lead Gen or event contact with a valid email or phone | Triage done: MQL, Nurture or Disqualified | Desk owner | Same business day |
| **MQL** | Meets the HubSpot MQL definition (`hubspot-setup.md` §3): target market, product interest (not only support), real company, and a timeline within 12 months OR a legacy or entry-level ERP OR the lead came from a campaign LP | First conversation held, OR 5 contact attempts made (then Nurture with reason `no_response`) | Desk owner | First touch within 1 business hour |
| **SQL** | After the consultation, sales confirms: a real need or trigger, a decision maker or influencer involved, a timeline within 12 months, and budget not ruled out (qualification score ≥ 9/14, §4) | Discovery completed and the scoping workshop agreed | Account executive | Discovery within 10 business days |
| **Discovery** | SQL with a discovery meeting booked (can be the same call as the consultation for smaller deals) | Requirements summary sent; workshop proposed with date and (if paid) fee | AE + pre-sales | 10 business days |
| **Scoping workshop** | Workshop accepted (free or paid, §5) | Workshop held; scope, phases and assumptions agreed in writing | Pre-sales / solution architect | BC: 1–2 sessions; F&O: 2–5 days |
| **Proposal** | Fixed-scope proposal sent | Verbal yes, or a negotiation round started | AE | Proposal within 5 business days of the workshop |
| **Won** | SOW or contract signed, first invoice raised | Handover to delivery (§9) | AE → PM | — |
| **Lost** | Client chose another partner or option, or stopped | `lost_reason` recorded, then the 90-day re-engagement track | AE | — |
| **Disqualified** | Not a fit | `disqualification_reason` **required** (job seeker, student, vendor, wrong market, too small, wrong product, no response, spam, duplicate, existing-customer support) | Whoever triaged | Same day |

**HubSpot hygiene:**
- Every stage change happens in HubSpot, the same day.
- MQL and SQL changes drive the ad-platform conversion events (§10), so a missing stage update makes the ads worse.

---

## 3. Speed to lead

**SLA:**
- First personal touch within **1 business hour**.
- Contact is attempted on the channel the lead is most likely to answer:
  - **GCC:** WhatsApp first, then a call, then email (same hour).
  - **India:** a call first, then WhatsApp, then email.
  - **Campaign LP leads with a phone number:** call within 15 minutes if possible. Intent is highest right after the form.

**Alerts:** every lead posts to Teams or Slack in real time (`LEADS_TEAMS_WEBHOOK_URL` / `LEADS_SLACK_WEBHOOK_URL`, with per-desk `_GCC` / `_INDIA` routing). Whoever is first on the desk claims it with a ✅ reaction and owns it.

**First WhatsApp message (GCC, adapt per lead):**
> Hello {first name}, this is {name} from Aplica Technologies in Dubai. Thank you for your enquiry about {Business Central / e-invoicing / upgrading NAV}. Would a 30-minute call today or tomorrow suit you? I can also answer a quick question here.

**First email (all markets):** the subject line repeats their need ("Your Dynamics 365 {topic} enquiry"). The body has 3 sentences and a meeting link (HubSpot Meetings). No attachments in the first email.

**Contact attempts before Nurture:** 5 over 10 business days (§6). Then set the lead status to `no_response` and move it to the nurture track. Do not delete it.

---

## 4. Qualification framework for ERP deals (score each 0–2; SQL at ≥ 9 of 14)

| Factor | 0 | 1 | 2 | Ask |
|---|---|---|---|---|
| **Need / trigger** | Curiosity only | General pain | A named trigger: compliance deadline, end of support, growth event, failed project | "What made you look at this now?" |
| **Current system** | Unknown | Excel or other | Tally, QuickBooks, Sage, Zoho, NAV, GP, AX, SAP B1 or an ageing ERP (a clear upgrade path) | "What do finance and operations run on today, and since when?" |
| **Scale** | Under 5 users, single entity, no growth | 5–20 users | 20+ users, or several entities or countries | "How many people would use the system? How many companies or branches?" |
| **Timeline / deadline** | None | 6–12 months | Under 6 months, or a hard date (UAE e-invoicing 1 Jul 2027, NAV 11 Jan 2028, new financial year) | "Is there a date you must be live by?" |
| **Budget** | Refuses to discuss | Expects "cheap" | Budget allocated or a range named | "Have you set aside a budget range for software and implementation this year?" |
| **Decision process** | Unknown | Influencer only | Decision maker engaged, process known | "Who else will be involved in choosing a partner, and how will you decide?" |
| **Fit** | Wrong product (only M365, payroll only) | Partial | Clear fit for BC, F&O or CRM, in our markets and industries | (judged by sales) |

**Budget orientation (licences only, Microsoft list prices; services quoted after scoping):**
- Business Central Essentials costs USD 80 and Premium USD 110 per user per month (from 1 Nov 2025).
- Example: 20 Essentials users ≈ USD 19,200 a year in licences alone.
- Use this to test whether the prospect's budget expectation is realistic. **Never quote an implementation price before the scoping workshop.** Give the cost drivers instead (users, entities, modules, integrations, migration, localisation, training).

---

## 5. Offer ladder

| Step | What it is | Price | Goal / exit |
|---|---|---|---|
| 1. **Free 30-minute consultation** | The site's primary CTA. Understand the trigger, current system and timeline; give honest advice, including "Dynamics 365 isn't right for you" | Free | Qualify (score ≥ 9) and agree discovery |
| 2. **Discovery call (45–60 minutes)** | The persona question bank (§7); demo of the relevant process; compliance proof (ZATCA / PINT-AE / GST in BC or F&O) | Free | Agree a scoping workshop |
| 3. **Scoping workshop / fixed-scope assessment** | BC: 1–2 sessions, usually **free** for qualified SQLs. F&O, multi-country, upgrades and rescues: a **paid fixed-fee assessment**, credited against the implementation if signed within 60 days (OWNER-SET fee per product) | Free or paid | Agreed scope, phases and assumptions. Also campaign offers: e-invoicing readiness review, NAV/GP migration assessment |
| 4. **Fixed-scope proposal** | Phases, deliverables, assumptions, price in the client's currency, payment milestones, and the AMC option | — | Signature |
| 5. **Implementation** | Phased delivery (§9 handover) | Fixed price per phase | Go-live and hypercare |
| 6. **AMC / support** | Annual maintenance contract. Offer it in every proposal as a line item | Annual | Renewal, expansion (CRM, Power BI, extra entities) and referrals |

---

## 6. Follow-up cadences by lead type

Day 0 is the day of submission. "Touch" means a personal message, not an automated one, unless it is marked *auto*. Stop the cadence as soon as the lead replies.

### 6.1 Consultation or demo request (contact form, "Book a free consultation", booked meeting): high intent
| Day | Channel | Action |
|---|---|---|
| 0 (within 1 hour) | WhatsApp (GCC) / call (India) → email | Personal reply and a meeting link |
| 0 | *auto* | HubSpot confirmation email (the thank-you page also offers booking) |
| 1 | Call | Second attempt; voicemail referring to the WhatsApp message |
| 3 | Email | A relevant case study (by industry or market) and two time options |
| 5 | WhatsApp | Short nudge: "Shall I hold Thursday 11:00 for you?" |
| 10 | Call + email | Last attempt: "Closing the loop". Then Nurture (`no_response`) |
| 30 | Email | Content from the matching nurture track (§8) |
| 90 | Email / WhatsApp | Re-engagement: a new deadline, new feature or new case study |

### 6.2 Campaign LP lead (paid; offer-specific, e.g. e-invoicing readiness review)
| Day | Action |
|---|---|
| 0 (≤ 15 minutes if a phone number was given) | Call, then WhatsApp, then email. Refer to **the exact offer on the LP** (check `lead_campaign_id`) |
| 1, 2 | Call + WhatsApp |
| 4 | Email: a short checklist or the deadline summary for their market |
| 7 | Call |
| 14 | Final email with a booking link, then the campaign nurture track |
| 30 / 60 / 90 | Track emails, a webinar invite, and a re-engagement message before the deadline |

### 6.3 Lead-magnet download (cost guide, checklist, ROI template): research stage
| Day | Action |
|---|---|
| 0 | *auto*: delivery email with the download link (signed, valid for 7 days) |
| 1 | If they are an MQL (real company and market): a personal email from the desk owner. "Any questions on {guide}? Happy to give a 30-minute view of your case." |
| 3 | LinkedIn connection request from the desk owner (a personal note, no pitch) |
| 7 | *auto*: the next useful resource (a case study in their industry) |
| 14 | Personal email: a single question about their trigger |
| 30 / 60 / 90 | Nurture track. If they visit a high-intent page (pricing, contact or a case study, seen through the HubSpot tracking code), the desk owner calls |

Lead-magnet leads that are not MQLs (students, vendors, wrong market) go straight to Disqualified or newsletter-only.

### 6.4 Newsletter sign-up: awareness
- **Monthly newsletter only.** No sales touches unless they convert on another form or match ICP enrichment (company size and market).
- **Quarterly:** invite them to the webinar.

### 6.5 Lost / no decision
- **90 days:** check in, with a new trigger or deadline.
- **180 days:** share a case study.
- **Before each regulatory milestone:** a relevant update, for example "UAE go-live 1 Jul 2027 is 90 days away".

---

## 7. Discovery call agenda and question bank

**Agenda (45 minutes):**
1. Their goals and why now (10 minutes)
2. Current systems and pain (10 minutes)
3. Scale, entities and compliance (5 minutes)
4. A short, relevant demo or case study (10 minutes)
5. Process, timeline and budget (5 minutes)
6. Agree the next step, either the scoping workshop or "not a fit" (5 minutes)

Send a recap within 24 hours.

### Questions by persona
**CFO / Finance Director**
- How long does month-end close take today, and what slows it down?
- How many legal entities, currencies and bank accounts? Is intercompany or consolidation done in Excel?
- Where are you on e-invoicing? UAE: has an ASP been appointed? KSA: a ZATCA Phase 2 wave? India: are IRP e-invoices issued from the ERP?
- What did your last audit flag?
- How do you want the business case framed: cost, risk or growth?

**IT Head / CIO**
- What runs today, which version, and is it on-premises or hosted? Is NAV, GP or AX in support?
- What integrations exist (banks, e-commerce, payroll, POS, WMS, CRM)? Which are custom?
- How much historic data must migrate, and how clean is it?
- Microsoft 365 / Entra ID set-up? Security or data-residency requirements?
- Who supports the system today, and what has gone wrong with past partners?

**Owner / MD / GM**
- What does the business look like in 3 years (branches, countries, revenue)?
- What decisions do you struggle to make because the data is late or wrong?
- Have you tried an ERP project before? What happened?
- Who will own the project internally?
- What would make this project a success in your eyes 12 months from now?

**Operations / Supply-chain head**
- How do you plan purchasing and production today (MRP, min/max, spreadsheets)?
- How do you see stock accuracy and fill rate by warehouse?
- Do you use van sales, warehouse scanning, landed cost or lot/serial traceability?
- Where do orders get stuck between sales, warehouse and finance?
- How much downtime can operations tolerate during cut-over?

---

## 8. Nurture tracks (HubSpot sequences or workflows on Pro; manual lists on Starter)

| Track | Enrol when | Content to send (in order) |
|---|---|---|
| **Outgrown Tally / QuickBooks / Sage / Zoho → BC** | `current_erp` is one of these, or the Tally LP | 1) Cost guide; 2) Coffee manufacturer case study (BC traceability); 3) "Signs you've outgrown your accounting software" article; 4) GST e-invoicing in BC (India) or VAT and Corporate Tax (UAE); 5) Invite to a consultation |
| **NAV / GP → BC** | `current_erp` NAV or GP, or the migration LP | 1) End-of-support dates explainer (NAV 11 Jan 2028, GP 31 Dec 2029); 2) Migration readiness checklist; 3) Bank-integration case study; 4) Webinar invite; 5) Offer of a migration assessment |
| **AX 2012 → F&O** | `current_erp` AX | 1) Risks of running an unsupported AX; 2) SDPL MRP on F&O case study; 3) Phased upgrade approach; 4) Offer of a paid assessment |
| **UAE e-invoicing 2027** | UAE + `e_invoicing_compliance`, or the e-invoicing LP | 1) Deadlines (ASP by 31 Mar 2027, go-live 1 Jul 2027); 2) Readiness checklist; 3) How PINT-AE works in Dynamics 365; 4) Webinar; 5) Offer of a readiness review. **After 31 Mar 2027:** change the message to "go live by 1 July" |
| **KSA ZATCA / Oman Fawtara** | KSA or Oman + compliance | 1) ZATCA Phase 2 in Dynamics 365 (existing ERP users); 2) Fawtara dates (1 Apr 2027 for OMR 5M+, 1 Oct 2027 for everyone else); 3) A case or reference call; 4) Consultation offer |
| **Multi-entity / F&O growth** | `finance_operations`, or 200+ staff | 1) BC vs F&O guide; 2) Seven Tides / Albaddad story (Albaddad's rental process on F&O); 3) Consolidation article; 4) Executive briefing offer |
| **Failed implementation rescue** | Message mentions an existing partner or problems | 1) "Rescue in 4 steps" article; 2) Offer of a health check (fixed-fee assessment); 3) Support and AMC overview |

**Rules:**
- One email a week at most.
- Every email has one CTA: "Book a free consultation" or the track's offer.
- Unsubscribed contacts get nothing.
- Leads from KSA, Oman and Qatar need marketing consent before nurture emails (`legalConsentOptions`).

---

## 9. Proposals and closing (GCC and India)

**Proposal structure:**
1. Their goals in their own words
2. Scope by phase
3. What is out of scope
4. Assumptions
5. Plan and milestones
6. Team (named roles; a GCC-facing lead plus Bengaluru delivery)
7. Price per phase in AED, SAR, INR or USD, with VAT or GST shown separately
8. Payment milestones
9. AMC option
10. References
11. Next steps, with a proposal validity date

**What wins in the GCC and India:**
- **References first.**
  - Offer a reference call with a client in the same market or industry (Seven Tides, AWJ and Albaddad in the UAE; SJS Decoplast, Gajra New Energy and IIHS in India; only where consent is confirmed).
  - In the GCC, a relationship meeting in person (Dubai office or the client's site) before the final decision often matters more than the document.
- **Local compliance proof.** Show ZATCA Phase 2, PINT-AE or GST e-invoicing working in a demo environment, not just as a bullet in the proposal.
- **Phased pricing.**
  - Split into Phase 1 (core finance + compliance, the fastest path to the deadline) and Phase 2 (operations, CRM, Power BI). This lowers the first approval amount and fits budget cycles.
  - India's financial year runs April–March. Most GCC businesses budget on the calendar year.
- **Fixed scope with clear change control** (we promise fixed-scope proposals publicly).
- **Timing:**
  - Avoid pushing hard decisions during Ramadan (around 8 Feb – 9 Mar 2027) or Eid. Book the workshop before it and the decision for after.
  - India: decisions cluster before 31 March (budget use) and at the start of the new financial year.
- **Competitive situations:**
  - Ask who else they are talking to.
  - Compete on certainty: scope, references, local team and compliance proof. Do not compete on the lowest day rate.
  - Never disparage competitors.
- **Closing steps:**
  - A verbal yes is followed by the SOW, then a kickoff date, within 48 hours.
  - Ask for the first milestone invoice at signature.

**Handover to delivery (Won):**
- Requirements summary, workshop notes, the signed SOW and key contacts go to the PM within 2 business days.
- Hold an internal kickoff before the client kickoff.
- Add the client to the AMC renewal calendar.

---

## 10. Closed-loop reporting

**In HubSpot (required fields):**
- `lifecycle stage` up to date the same day
- `disqualification_reason` on every disqualified lead
- `lost_reason` on lost deals (price, chose another partner, no decision, timing, product fit)
- deal amount and close date on every opportunity

**Sync back to ad platforms** (`hubspot-setup.md` §6): the HubSpot ad conversion events **MQL** (value 50) and **SQL** (value 300) feed Google Ads and LinkedIn.
- Start them as secondary conversions.
- Make them primary once there are 30 or more a month (`measurement-plan.md` §5).
- This only works if sales updates stages promptly. A late SQL is invisible to bidding.
- Disqualification reasons feed the negative keyword lists every week (job seekers → "jobs, careers, salary"; students → "course, certification, training").

**Weekly pipeline review (Monday, 30 minutes, GCC and India desks together):**
1. **Speed to lead last week:** % contacted within 1 business hour (target ≥ 80%). Name every miss and its cause.
2. **Funnel by market and source:** leads → MQL → SQL → workshop → proposal, plus cost per SQL by campaign.
3. **Disqualification reasons:** top 3 and the action for each (ad negatives, form changes, LP copy).
4. **Deals:** every proposal older than 14 days, with its next step and date.
5. **Content requests from sales:** which questions or objections need a page, case study or LP section. Send them to marketing for the content calendar.

**Monthly (with marketing):** SQLs and pipeline value by channel and campaign; win rate; average sales cycle; budget reallocation using `reporting/day-30-decision-rules.md`.

---

## 11. Templates checklist (create in HubSpot)
- [ ] Snippets: first WhatsApp (GCC, India), first email per lead type, the "closing the loop" email
- [ ] Sequences (Sales Hub Starter or higher): consultation request, campaign LP, lead magnet
- [ ] Meeting types: Free consultation (30 minutes), Discovery (45 minutes), Scoping workshop
- [ ] Proposal template (§9 structure) with currency variants
- [ ] Deal pipeline stages matching §2 (Discovery, Scoping workshop, Proposal, Negotiation, Won, Lost)
- [ ] Required properties at stage change: `disqualification_reason`, `lost_reason`
