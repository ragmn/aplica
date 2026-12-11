# Paid media plan: Aplica Technologies (Dynamics 365), GCC and India

**Prepared:** 2026-12-08 · **Markets:** UAE and KSA first, then Qatar, Oman, Kuwait and Bahrain; India (metros) · **Language:** English only at launch · **CRM:** HubSpot (Starter) · **Goal:** the largest number of qualified B2B leads, with full attribution.

**How to read this:**
- **ESTIMATE** means a benchmark or my own estimate, not platform data.
- **VERIFY** means a date or feature still to be confirmed.
- **OWNER-CONFIRM** means a business fact only Aplica can confirm.
- **L** is the site launch date. The target is the first half of January 2027 (OWNER-CONFIRM). Paid media never launches before the new site is live with tracking.

Related files:
- `google-ads/`: import-ready Google Ads Editor CSVs and README
- `campaign-registry.csv`: every `campaign_id`, its LP, UTMs and names on every platform
- `utm-conventions.md`
- `linkedin-ads.md`
- `microsoft-ads.md`
- `reporting/day-30-decision-rules.md`
- `reporting/looker-studio-spec.md`

---

## 1. Channel priority

| Priority | Channel | Role | Start |
|---|---|---|---|
| **P0** | **Google Search by country**, high intent only (8 campaigns, see `google-ads/README.md`) | Main lead source | L+0 |
| **P0 (free)** | Microsoft **Partner Center profile** | Referrals from "Find a partner" | Now |
| **P0 (free)** | **Microsoft Marketplace listing-only consulting offers**: BC Quick-Start, UAE e-invoicing readiness assessment, NAV/GP → BC assessment, Copilot agents workshop. **Requires a verified Solutions Partner designation** (OWNER-CONFIRM). Listing-only offers can't use the Migration or Support categories, so use Assessment, Workshop or Implementation. | Free leads into the Partner Center Referrals workspace, then Power Automate / HTTPS to HubSpot | When the designation is confirmed |
| **P0 (free)** | **Google Business Profiles**: Dubai and Bengaluru | Map pack, trust | Once the NAP is confirmed |
| **P0** | Remarketing audiences on every platform, collected from day 1 | Fill pools for P1 | L+0 |
| **P1** | **LinkedIn**: Lead Gen Forms, retargeting; at Tier B also Document Ads, Thought Leader Ads, Conversation/Event Ads | GCC decision-makers who aren't searching | L+7 |
| **P1** | **Microsoft Advertising** (imported from Google, with LinkedIn profile bid adjustments) | Extra Search reach; Bing and Copilot | L+14 |
| **P1** | WhatsApp CTAs on LPs, plus **Meta click-to-WhatsApp retargeting** (Tier B) | Conversion channel in the GCC and India | L+30 |
| **P1** | Monthly webinar + HubSpot nurture | Long ERP cycles | Jan 2027 |
| **P1** | Google Demand Gen / YouTube **remarketing only** | Nurture | L+30 |
| **P1 (free)** | Clutch, GoodFirms, G2 profiles + 10 reviews in 90 days; Bing Webmaster Tools + IndexNow | Trust, AI-search visibility | Now |
| **P2** | Clutch sponsored placement (once reviews exist), regional press roundtables, IndiaMART test (only with a fixed-price India BC package) | Test | Month 3+ |
| **P2** | Programmatic ABM (6sense, Demandbase, etc.) | Only above about USD 20k/mo spend | — |
| **Skip** | Performance Max and AI Max (for 60+ days); Google lead form assets; Capterra/GetApp (they list software, not partners); Naukri, JustDial, Quora, Reddit; Arabic Search ads until Arabic LPs exist (Google removed Search language targeting in Sep–Nov 2026) | — | — |

## 2. Budget tiers (USD per month; reallocate by cost per SQL from day 45)

### Tier A: USD 3,000
| Line | $/mo |
|---|---|
| Google Search: UAE (High intent 350 + E-invoicing 400) | 750 |
| Google Search: KSA High intent 450 + Migration 200 (KSA legacy NAV/AX is the main Migration audience) | 650 |
| Google Search: India (High intent 200 + Tally 150) | 350 |
| Google Search: GCC Other 150 + Brand 50 | 200 |
| Microsoft Advertising (from L+14) | 250 |
| LinkedIn: 1 LGF (UAE e-invoicing) + 1 retargeting | 700 |
| Google remarketing (Demand Gen, from L+30) | 100 |
| **Total** | **3,000** |

**Expected (ESTIMATE): about 400–550 search clicks, 18–35 leads and 5–10 SQLs a month. Blended CPL about $85–165.**

### Tier B: USD 10,000
| Line | $/mo |
|---|---|
| Google Search (UAE 1,700 · KSA 1,100 + Migration 800 · India 900 · GCC Other 300 · Brand 100) | 4,900 |
| Google Demand Gen / YouTube remarketing | 500 |
| Microsoft Advertising | 900 |
| LinkedIn (LGF GCC 1,000 / India 400 · Document + Thought Leader 900 · retargeting + Conversation/Event 700) | 3,000 |
| Meta click-to-WhatsApp + retargeting (UAE, KSA, India) | 400 |
| Test reserve (webinar promotion, Clutch sponsored test) | 300 |
| **Total** | **10,000** |

**Expected (ESTIMATE): 70–130 leads and 15–30 SQLs a month. Blended CPL about $75–140.**

**Caveat:** every CPC and CPL above comes from agency blogs and is **UNVERIFIED**. Search volumes are small; "erp software uae" gets about 590 searches a month. Before setting final budgets, run the Keyword Planner validation in `google-ads/README.md` §6.

**Reallocation:** from day 45, move about 20% of budget each fortnight toward the market, campaign or channel with the lowest **cost per SQL**, not cost per lead. Rules are in `reporting/day-30-decision-rules.md` §5.

## 3. Campaign themes (fact-checked, with dates)

| # | Theme | Hook (fact) | Source / status | Campaign ID | Priority |
|---|---|---|---|---|---|
| 1 | **UAE e-invoicing for businesses under AED 50M: the lead campaign** | Appoint an Accredited Service Provider (ASP) by **31 Mar 2027**; go live **1 Jul 2027**. Peppol 5-corner model, PINT-AE. | UAE MoF Ministerial Resolution 244/2025 as amended by MR 66/2026; Deloitte; RSM. CONFIRMED. | `ae_einvoicing_2027` | P0 |
| 1b | UAE e-invoicing for AED 50M+ (rescue/hypercare) | ASP deadline was **30 Oct 2026** (passed). Go-live **1 Jan 2027**. | Same. CONFIRMED. | `ae_einvoicing_2027` (paused rescue ad group) | P1, time-bound |
| 2 | Business Central partner, UAE / India | Fixed-scope proposals; licensing explained in AED/INR. BC list price $80 Essentials / $110 Premium from **1 Nov 2025**. Use this on LPs only, not in ads. | Microsoft Dynamics 365 blog (May 2025). CONFIRMED. | `ae_bc_partner`, `in_bc_partner` | P0 |
| 3 | **NAV 2018 → Business Central** | Extended support ends **11 Jan 2028**. | Microsoft Lifecycle. CORRECTED from 12 Jan. | `gccin_navgp_migration` | P0 evergreen |
| 4 | GP → Business Central | Support and updates end **31 Dec 2029**; security patches until **30 Apr 2031**; no new licences for new customers. | Microsoft D365 blog, Sep 2024. CONFIRMED. | `gccin_navgp_migration` | P1 |
| 5 | AX 2012 → Dynamics 365 F&O | AX 2012 R3 extended support **ended 10 Jan 2023**. | Microsoft Lifecycle. CONFIRMED. | `gcc_ax_fo_upgrade` | P1 (GCC enterprise) |
| 6 | India: outgrown Tally → BC with GST e-invoicing | Businesses with **AATO ₹10 Cr+** must report e-invoices to the IRP **within 30 days** (since 1 Apr 2025). | GSTN advisory via Tally / entrepreneur.com. VERIFY on GSTN. | `in_tally_bc` | P0 |
| 7 | KSA: ZATCA-ready upgrade for **existing NAV/AX/legacy ERP users** | ZATCA Phase 2 integration in scope of BC/F&O projects. **ZATCA Wave 25 (SAR 187.5k threshold, 1 Feb 2027) is DEMOTED**: those are micro-businesses, not Dynamics 365 buyers. Don't use Wave 25 as an ad hook. | zatca.gov.sa / EY (Wave 25 facts CONFIRMED; strategic fit rejected) | `sa_d365_partner` | P0 |
| 8 | Oman Fawtara readiness | **1 Apr 2027** for supplies above OMR 5M; **1 Oct 2027** for the rest. Decision 189/2026 (Gazette 1660, 9 Aug 2026) supersedes the older Feb/Aug 2027 roadmap. | Sovos; Gulf News. CONFIRMED. | `gcc_d365_partner` (Oman ad group) | P2 (low volume) |
| 9 | UAE Corporate Tax-ready ERP | 9% above AED 375k taxable income (Federal Decree-Law 47/2022) | Well established | LP copy only | P1 |
| 10 | Copilot / Payables Agent in BC v29 | BC 2026 release wave 2 (v29, GA Oct 2026): Payables Agent PO matching GA | Microsoft Learn "What's new 29.0" | Thought Leader Ads, webinar #3 | P1 |
| 11 | Qatar e-invoicing | Draft law approved in 2026; **no dates set**. Awareness only. | EY Tax News, 20 Oct 2026 | — | P2 |

**Copy rules** for all channels:
- Claims are limited to: Microsoft CSP partner; offices in Dubai and Bengaluru; fixed-scope proposals; ZATCA / UAE e-invoicing / GST in scope; and the dated facts above.
- Show "Microsoft Solutions Partner" only once `credentials.solutionsPartnerVerified` is true. Use "200+ go-lives" and "18 years" only once they are substantiated (`data/company.ts` stats are OWNER-CONFIRM).
- Never use "guaranteed", "#1", "zero data loss", "100%" or "ISO 27001 certified".
- Keep the brand on **Dynamics 365**, not "Microsoft 365".
- Currencies: USD, AED, SAR and INR only.

## 4. 30/60/90-day plan

### 4.1 Pre-launch (now → L)
- Clear the prerequisites checklist (§7).
- Build the Google account from `google-ads/` with everything Paused. Then validate in Keyword Planner and adjust the caps and budgets.
- Ship the first LPs in Contentful in this order:
  1. `uae-e-invoicing-dynamics-365`
  2. `business-central-partner-uae`
  3. `business-central-partner-india`
  4. `nav-gp-to-business-central`
  5. `tally-to-business-central`
  6. `ax-to-dynamics-365-finance-operations`
- Register every ID in `campaign-registry.csv` and create a HubSpot Campaign per ID.
- Write the day-30 decision rules into the team calendar (`reporting/day-30-decision-rules.md`).
- **This week: GITEX follow-up** (§6).

### 4.2 Days 1–30: launch and learn
- **L+0:** Google Brand, UAE High intent, UAE E-invoicing 2027, KSA High intent, India High intent, India Tally and Migration go live. GCC Other starts once the country hubs are live.
  - Bidding: Max Clicks with a cap for 10–14 days, then Max Conversions.
  - Mine search terms **daily** for 2 weeks.
- **L+7:** LinkedIn LGF (UAE e-invoicing) + retargeting.
- **L+14:** Microsoft Ads import with LinkedIn profile bid adjustments.
- **Weekly:** the scorecard and sales feedback meeting (disqualification reasons).
- **Day 30:** apply the leading-indicator rules: CTR ≥ 5%, LP CVR ≥ 4%, junk rate < 20%, ≥ 60% of leads contacted within 1 hour, MQL share within 14 days, cost per engaged session.

### 4.3 Days 31–60: expand
- Demand Gen remarketing on.
- Tier B: LinkedIn Document Ads (NAV/GP guide, AX roadmap), Thought Leader Ads, Meta click-to-WhatsApp retargeting.
- Webinar #1 (January): **"UAE e-invoicing 2027: what your ERP must change"**, plus a ZATCA segment for legacy ERP users.
- LP A/B tests run via **Google Ads Experiments** and Contentful variants: form length, assessment vs consultation offer, WhatsApp CTA.
- Pause any ad group whose CPL is more than 2× the market average after 50+ clicks.
- Confirm HubSpot MQL/SQL events show "Recording" in Google and LinkedIn.
- **Ramadan schedule live** (§5).
- Build one **Arabic KSA LP**. Arabic Search ads start only once it is live.
- **Day 45:** start reallocating by cost per SQL.
- HubSpot Pro decision: upgrade if spend is above about $3k/mo, or leads above about 100/mo, or you need scoring/routing.

### 4.4 Days 61–90: optimise and scale
- tCPA on campaigns with 30+ conversions in 30 days. MQL/SQL become the primary goal wherever there are 30+ events a month. Then value-based bidding.
- **AI Max test** on the best UAE campaign only, with strict negatives and brand exclusions.
- **PMax stays off** unless all of these hold:
  - bot protection is live;
  - MQL/SQL sync is working;
  - there are 30+ SQL-quality conversions a month;
  - brand exclusions and account negatives are set;
  - URL expansion is off.
- Webinars #2 (NAV/GP deadlines) and #3 (Copilot agents in BC).
- LEAP 2027 meetings campaign (§6).
- Collect 10+ Clutch, G2 and Google reviews.
- **Day 90:** set the month-4 budget split from the page quadrant (fix / push / scale / cut) and cost per SQL.

**What one month can and can't show:** ERP sales cycles run 3–9 months (ESTIMATE). At day 30, judge on leading indicators only. Judge cost per SQL from day 60–90, and revenue from month 6–12.

## 5. Calendar and scheduling notes

- **Weekends:** the UAE weekend is Sat–Sun (since 1 Jan 2022). KSA, Qatar, Kuwait, Bahrain and Oman have Fri–Sat weekends. India has Sunday off (Saturday is often a working day). The schedules are in `google-ads/ad-schedule.csv`.
- **Ramadan 2027: approximately 8 Feb – 9 Mar 2027.** This is APPROXIMATE because it depends on moon sighting. Eid al-Fitr is about 10–12 Mar.
  - Shift GCC ad schedules to about **10:00–15:00 and 21:00–01:00** local time. Office hours shorten and evening browsing rises.
  - Keep Brand, High intent and E-invoicing running. CPCs often soften, but decisions slow down. Don't launch new tests or LPs during Ramadan.
  - Lower GCC LinkedIn budgets by about 30%. Don't schedule webinars in Ramadan; run webinar #2 after Eid.
  - Pause non-brand GCC campaigns for the 3 Eid holiday days, or cut them by 70%.
  - Front-load UAE e-invoicing spend into **January to early February 2027**. The 31 Mar 2027 ASP deadline falls three weeks after Eid.
- **India:** budgets slow around **Holi (about 22 Mar 2027)** and the financial year-end (**31 Mar**). Late March decisions are often budget-driven, so push "start in FY 2027-28" messaging in March. Diwali 2027 falls in Oct/Nov.
- **Year-end 2026:** expect low B2B activity from 24 Dec to 2 Jan. Don't launch paid campaigns in that window; launch at L with a full week ahead.

## 6. Events

**GITEX Global 2026: 8–11 Dec 2026, Expo City Dubai (this week). Actions:**
1. Scan or collect every conversation. Note company, role, current ERP and timeline, and **whether they agreed to follow-up**.
2. Within 48 hours, import the scans into HubSpot with:
   - `lead_campaign_id = ae_gitex_2026`
   - `ft_utm_source = event`
   - `ft_utm_medium = offline`
   - the qualification fields
3. Assign owners by `target_market`.
4. Personal follow-up by email or WhatsApp within 2 business days. Link to the right LP with UTMs (`utm_source=event&utm_medium=offline&utm_campaign=ae_gitex_2026`), or the HubSpot Meetings link.
5. Send LinkedIn connection requests from the person who met them.
6. Upload consenting contacts as a LinkedIn and Google Customer Match audience (`gitex_2026_contacts`) for retargeting in January. **Only include contacts with a lawful basis**; KSA, Oman and Qatar contacts need consent.
7. Log the outcomes in the registry: number of conversations, MQLs and meetings.
8. Plan GITEX 2027 exhibitor or partner-pavilion participation (VERIFY options with Microsoft).

**LEAP 2027, Riyadh. Dates TO CONFIRM** (reported as 12–15 Apr 2027, UNVERIFIED; the 2026 edition was rescheduled).
- About 6 weeks out: LinkedIn Conversation Ads and a HubSpot email sequence to KSA CFOs, CIOs and IT directors (`sa_leap_2027`), offering pre-booked meetings.
- Run the same post-event routine as GITEX.

**Microsoft AI Tour:** no 2027 dates found for Dubai or Mumbai. Monitor aitour.microsoft.com.

## 7. Prerequisites checklist (all must be ✅ before any paid spend)

**Accounts and billing**
- [ ] Google Ads **advertiser verification** done; billing entity and payment method set; time zone GST; currency decided (USD recommended).
- [ ] Google Ads linked to GA4 (`G-8NYXDTW8SZ`) and Search Console. HubSpot connected **directly, not through an MCC**.
- [ ] Microsoft Ads and LinkedIn Campaign Manager accounts created, verified and billed.

**Tracking**
- [ ] CookieYes + Consent Mode v2 region defaults live (SA/OM/QA opt-in for ads; AE/KW/BH/IN notice + opt-out, pending legal review).
- [ ] GTM live with GA4, the Google Ads tag + Enhanced Conversions for Leads, LinkedIn Insight, UET, Clarity and HubSpot `js-eu1`.
- [ ] Attribution cookies capture UTMs + gclid/gbraid/wbraid/msclkid/li_fat_id/fbclid. Test lead: `?utm_source=test&gclid=TEST` arrives in HubSpot with `ft_*`/`lt_*`.
- [ ] `generate_lead` fires **once** on `/thank-you/[type]` with user data. The Google Ads conversion shows **"Recording"**.
- [ ] `book_meeting` fires from HubSpot Meetings (`NEXT_PUBLIC_MEETINGS_URL`).
- [ ] HubSpot ad conversion events created per `hubspot-setup.md` §6: MQL 50, SQL 300, Meeting booked 150 (fixed USD, OWNER-CONFIRM). Starter limit is 5. Import them into Google as **Secondary** first, and don't make GTM `book_meeting` and HubSpot "Meeting booked" Primary at the same time.
- [ ] GA4 custom dimensions registered: `page_type`, `market`, `product`, `campaign_id`, `variant_id`, `cta_location`, `form_type`. Internal (office) IPs excluded. BigQuery export on.

**Landing pages and site**
- [ ] Each LP returns 200, has `noindex`, shows market-correct copy (no UK/EU, £ or +44), and its form posts to `/api/lead` with `campaignId`.
- [ ] Turnstile, honeypot and rate limit live on `/api/lead`. A synthetic daily test lead and alert are set up.
- [ ] Privacy, terms and cookies pages show the real entities (APLICA Technologies Co LLC, Dubai; Aplica Technologies (India) Pvt Ltd).
- [ ] No unverifiable claims anywhere on the site: Google Ads misrepresentation policy.

**Ads hygiene**
- [ ] Shared negative lists attached; brand negatives in non-brand campaigns; auto-apply recommendations off; Presence-only location; PMax and AI Max off.

**Sales and HubSpot ops**
- [ ] Lead / MQL / SQL definitions written; required `disqualification_reason` property; owners by `target_market`; **1-hour SLA**; WhatsApp follow-up numbers confirmed.
- [ ] SPF, DKIM and DMARC set for the HubSpot sending domain.

## 8. Free channels checklist

- [ ] **Partner Center profile** ("Find a partner"):
  - Markets UAE, KSA, Qatar, Oman, Kuwait, Bahrain and India.
  - Products: BC, F&O, CRM.
  - Industries and languages (English; Arabic only if staff can serve it, OWNER-CONFIRM).
  - Website link with UTMs (`utm_source=partner_center&utm_medium=referral&utm_campaign=all_partner_center`).
  - Respond to referrals within 24 hours.
- [ ] **Marketplace listing-only offers**: only once the **Solutions Partner designation is verified**. Categories: Assessment, Workshop, Implementation, PoC, Briefing. Route referrals to HubSpot via Power Automate → HTTPS endpoint. **Don't use "transactable" offers.**
- [ ] Check **Partner Center investments/incentives** for GP/NAV → BC and AX → F&O migrations (VERIFY current program names).
- [ ] **Google Business Profiles: Dubai and Bengaluru**, once the canonical NAP is confirmed in `data/company.ts`.
  - Category: Software company / Business management consultant.
  - Website link with UTMs (`utm_source=gbp&utm_medium=organic_local`).
  - Weekly posts; ask for a review after every go-live.
- [ ] **Clutch, GoodFirms and G2 (services)**: complete the profiles. Aim for 10+ verified reviews in 90 days (with client consent).
- [ ] **Bing Webmaster Tools + IndexNow** (owned by the SEO track). Bing's index feeds Microsoft Copilot and ChatGPT search.
- [ ] **LinkedIn company page** (`/company/aplica-tech-global`): 3 posts a week. Founder and practice-head posts become Thought Leader Ads.
- [ ] **WhatsApp Business** profile for each desk: catalogue of offers and quick replies with UTM-tagged LP links.

## 9. Sources

- UAE e-invoicing: [MoF MR 66/2026](https://mof.gov.ae/wp-content/uploads/2026/05/Ministerial-Resolution-No.-66-of-2026-Amending-Certain-Provisions-of-Ministerial-Resolution-No.-244-of-2025-Regarding-the-Implementation-of-the-Electronic-Invoicing-System-En-20260514.pdf) · [Deloitte](https://deloitte.com/middle-east/en/services/tax/perspectives/uae-e-invoicing-asp-appointment-deadline-extended-but-go-live-remains-01012027.html) · [RSM UAE](https://www.rsm.global/uae/node/272)
- ZATCA Wave 25: [ZATCA](https://zatca.gov.sa/en/MediaCenter/News/Pages/Wave25-E-invoicing.aspx) · [EY](https://www.ey.com/en_gl/technical/tax-alerts/saudi-arabia-announces-25th-wave-of-phase-2-e-invoicing-integration)
- Oman Fawtara: [Sovos (Decision 189/2026)](https://sovos.com/regulatory-updates/vat/oman-fawtara-rollout-timelines-revised/) · [Gulf News](https://gulfnews.com/business/economy/oman-mandates-e-invoicing-for-vat-registered-businesses-from-april-2027-1.500635473)
- Qatar: [EY Tax News 20 Oct 2026](https://taxnews.ey.com/news/2026-1020-qatar-approves-draft-e-invoicing-law-and-implementing-regulations)
- India 30-day IRP rule: [Entrepreneur India](https://india.entrepreneur.com/news-and-trends/stricter-gst-e-invoicing-rules-businesses-beyond-inr-10/489361) · [Tally](https://tallysolutions.com/gst/e-invoicing-limit-india/)
- Microsoft lifecycle: [NAV 2018](https://learn.microsoft.com/en-us/lifecycle/products/dynamics-nav-2018) · [AX 2012 R3](https://learn.microsoft.com/en-gb/lifecycle/products/dynamics-ax-2012-r3) · [GP end of support](https://microsoft.com/en-us/dynamics-365/blog/it-professional/2024/09/25/announcing-end-of-support-for-dynamics-gp)
- BC pricing: [Microsoft blog, effective Nov 2025](https://www.microsoft.com/en-us/dynamics-365/blog/business-leader/2025/05/06/new-microsoft-dynamics-365-business-central-pricing-effective-november-2025/) · BC v29: [Microsoft Learn](https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/whatsnew/whatsnew-update-29-0)
- Google Ads changes: [language targeting removal](https://developers.google.com/ads/blog/posts/2026/08/google-ads-language-targeting-changes) · [offline click import closed to new adopters 15 Jun 2026](https://developers.google.com/ads/blog/posts/2026/05/changes-to-offline-click-conversion) · [location targeting](https://support.google.com/google-ads/answer/1722043?hl=en)
- HubSpot: [Google Ads conversion events (Starter: 5)](https://knowledge.hubspot.com/ads/create-and-sync-ad-conversion-events-with-your-google-ads-account) · [LinkedIn conversion events](https://knowledge.hubspot.com/create-and-sync-ad-conversion-events-with-your-linkedin-ads-account)
- Marketplace: [Plan a professional service offer](https://learn.microsoft.com/en-us/partner-center/marketplace-offers/plan-professional-service-offer)
- Microsoft Ads LinkedIn targeting: [Search Engine Land (seniority)](https://searchengineland.com/microsoft-ads-expands-linkedin-targeting-with-job-seniority-filters-480296) · [PPC News Feed (target and bid)](https://ppcnewsfeed.com/ppc-news/2026-10/microsoft-enables-target-bid-linkedin-audiences/)
- Benchmarks (ESTIMATE): [Digital Rocket MENA 2026](https://digital-rocket.io/blog/performance-marketing-benchmarks-mena-2026.html) · [bigalc UAE](https://bigalc.ae/blog/google-ads-cost) · [182adflow KSA](https://www.182adflow.com/blog/google-ads-cost-saudi-arabia.html) · [upGrowth India](https://upgrowth.in/google-ads-pricing-india-2026/) · [42 Agency LinkedIn](https://intel.42agency.com/b2b-benchmarks/linkedin-ads-benchmarks/)
- Events: [GITEX Global 2026](https://www.gitex.com/gitex-global-2026) · [Khaleej Times](https://www.khaleejtimes.com/uae/dubai-gitex-global-2026-dates-venue-everything-need-to-know) · [Arab News: LEAP rescheduled](https://www.arabnews.com/node/2636900)
- Weekends: [The National](https://www.thenationalnews.com/mena/2021/12/07/when-is-the-weekend-in-the-arab-world)
