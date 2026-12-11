# LinkedIn Ads plan (P1): GCC and India

**Status:** draft, 2026-12-08. Launch starts in week 2 after site launch (L+7). Prerequisites:
- Insight Tag firing through GTM with consent.
- HubSpot–LinkedIn connection live.
- Lead Gen Form sync tested end to end.
- The privacy policy URL shows the real entities.

Figures marked **[EST]** are benchmarks from 2026 blogs, not LinkedIn data. Items marked **[VERIFY]** need checking in Campaign Manager.

Campaign IDs come from `campaign-registry.csv`. LinkedIn campaign names follow this pattern:

`<campaign_id> | <format> | <audience> | <market>`

For example: `ae_einvoicing_2027 | LGF | Finance+IT | UAE 11-500`.

---

## 1. Account setup checklist

- [ ] Use Campaign Manager ad account currency **USD**. Name the billing entity: APLICA Technologies Co LLC or APLICA Technologies (India) Pvt Ltd (OWNER-CONFIRM which entity pays).
- [ ] Link the company page `linkedin.com/company/aplica-tech-global` to the ad account.
- [ ] **Insight Tag** goes in through GTM (owned by the lead dev). Set the consent gate per region:
  - SA, OM, QA: opt-in.
  - IN, AE, KW, BH: notice + opt-out.
- [ ] **Conversions** (Campaign Manager › Analyze › Conversion tracking):
  - `Lead – website form`: GTM event `generate_lead`. Category Lead. Value: none (Starter lifecycle values come via HubSpot).
  - `Meeting booked`: GTM event `book_meeting`.
  - `LP view (engaged)`: secondary, for optimisation only if lead volume is too low.
  - Attribution window: 30-day click, 7-day view. Set view-through to observe only.
- [ ] **HubSpot integration** (HubSpot › Marketing › Ads › Connect account › LinkedIn):
  - Turns on **Lead Gen Form sync** (forms map to HubSpot contacts).
  - Turns on **audience sync** (HubSpot lists to Matched Audiences).
  - Turns on **LinkedIn ad conversion events** via the Conversions API. Use the same events defined in `hubspot-setup.md` §6: `MQL` (50), `SQL` (300) and `Meeting booked` (150), all fixed USD values and OWNER-CONFIRM. HubSpot Starter allows **5 ad conversion events**. If HubSpot counts each network separately [VERIFY in the portal], send `MQL` and `SQL` to LinkedIn and keep `Meeting booked` on Google only.
- [ ] Capture `li_fat_id` from the click URL into the attribution cookie. The site's attribution code (owned by the LEADS builder) already lists it.
- [ ] Audience Expansion: **OFF** on every campaign. LinkedIn Audience Network: **OFF** for LGF and Sponsored Content at launch, because it sends low-quality traffic. Test it later on retargeting only.

## 2. Targeting specification

### 2.1 Locations
Use LinkedIn's **"Recent or permanent location"** setting.
- **GCC campaigns:** United Arab Emirates, Saudi Arabia, Qatar, Kuwait, Oman, Bahrain. Use one combined campaign and segment by creative, because GCC CFO pools are small.
- **India campaigns:** Bengaluru, Mumbai, Pune, Delhi NCR (New Delhi, Gurugram, Noida), Hyderabad, Chennai and Ahmedabad (metro areas).
- **UAE-only offer** (e-invoicing): United Arab Emirates only.

### 2.2 Audience A: "Finance and IT decision-makers", the core LGF audience
| Facet | Include |
|---|---|
| Job functions | Finance, Accounting, Information Technology, Operations, Purchasing |
| Seniority | Owner, Partner, CXO, VP, Director. Add **Senior** only together with the Information Technology function (as a separate audience, A-IT). |
| Job titles (layer with OR, as an alternative audience A-T) | Chief Financial Officer, Finance Director, Financial Controller, Group Financial Controller, Head of Finance, Finance Manager (GCC mid-market only), Chief Information Officer, IT Director, Head of IT, IT Manager (GCC mid-market only), ERP Manager, Chief Operating Officer, Operations Director, Supply Chain Director, Managing Director, General Manager |
| Company size | **BC offers:** 51–200, 201–500. Add **11–50** for the UAE e-invoicing offer only (trading companies). **F&O / AX offers:** 501–1,000, 1,001–5,000, 5,001–10,000, 10,001+ |
| Industries | Manufacturing; Wholesale; Retail; Construction; Transportation, Logistics, Supply Chain and Storage; Food and Beverage Manufacturing/Services; Hospitals and Health Care; Professional Services; Oil and Gas (services); Real Estate |
| Member skills (for legacy-system offers only, AND-ed with functions) | Microsoft Dynamics NAV, Microsoft Dynamics GP, Microsoft Dynamics AX, Tally ERP, SAP Business One, QuickBooks, Sage |

**Exclusions** (apply to every campaign):
- Seniority: Entry, Training, Unpaid.
- Job functions: Human Resources, Education, Military and Protective Services.
- Companies (upload list `excl_competitors_and_self`): Microsoft, Aplica Technologies, and known Dynamics 365 partners in the GCC and India. **OWNER-CONFIRM** the competitor list, about 50–150 names.
- Matched audience: HubSpot list "Customers" (synced). Also "Open deals" on cold campaigns.
- Degrees/fields of study are left empty. Use Member traits › "Job seekers" exclusion if available [VERIFY].

### 2.3 Matched audiences (build on day 1 so they fill)
| Audience | Source | Retention | Use |
|---|---|---|---|
| `web_all_90d` | Insight Tag: all aplicatech.com | 90 d | Retargeting |
| `web_lp_30d` | Insight Tag: URL contains `/lp/` | 30 d | Retargeting with the offer reminder |
| `web_pricing_solutions_90d` | URL contains `/solutions/` or `pricing` | 90 d | Retargeting |
| `web_converters_180d` | URL contains `/thank-you/` | 180 d | **Exclude** from lead campaigns |
| `lgf_openers_90d` | Lead Gen Form opened, not submitted | 90 d | Retargeting |
| `hs_mql`, `hs_open_deals`, `hs_customers` | HubSpot list sync | live | Exclude, or nurture with Thought Leader Ads |
| `abm_gcc_targets` | Company list upload: 200–500 target accounts per market | static, refresh monthly | ABM on F&O and AX |
| `gitex_2026_contacts` | Contact list from GITEX scans | static | Only for contacts who agreed to follow-up. Check consent before uploading. |

**ABM list ideas** (Sales builds these; **OWNER-CONFIRM**):
- UAE mid-market groups with under AED 50M revenue in trading, distribution and manufacturing (the e-invoicing offer).
- KSA mid-market manufacturers and distributors known to run NAV, AX or legacy ERP.
- RHQ-licensed multinationals in Riyadh (F&O).
- India multi-entity manufacturers on Tally (BC).

LinkedIn retired **Lookalike audiences** in 2024. Its replacement, "Predictive audiences", needs a source list of 300+ members [VERIFY]. Test it in month 2 from `hs_mql`.

**Audience size:** each campaign needs 300+ matched members to serve. Aim for **20k–80k** for LGF [EST]. If a GCC audience drops below 20k:
1. Widen the company size.
2. Then add the Senior seniority level.
3. Don't turn on Audience Expansion.

## 3. Formats and when to use them

| Format | Use | Launch timing |
|---|---|---|
| **Lead Gen Form (single image / document)** | Main lead source. Pre-filled, usually the lowest CPL. | L+7 (Tier A and B) |
| **Website retargeting (single image)** | Proof and offer reminders to `web_lp_30d` and `web_all_90d` | L+7 |
| **Document Ads** | Gated guides: "UAE e-invoicing ERP readiness checklist (PINT-AE fields)", "NAV 2018 → Business Central migration guide", "AX 2012 → F&O roadmap". Gate after 2–3 preview pages with an LGF. | L+30 (Tier B) |
| **Thought Leader Ads** | Boost posts by the founder or practice head: e-invoicing commentary, Copilot agents in BC v29, migration deadlines. Low CPC; fills the retargeting pools. Needs the member's permission. | L+30 (Tier B) |
| **Conversation Ads** | **Only** for booking event meetings (LEAP 2027) and webinar invites to MQLs and retargeting pools. Never cold. | Event − 6 weeks |
| **Event Ads** | Webinar registrations (the January e-invoicing webinar) | Webinar − 3 weeks (Tier B) |
| Video | Skip until we have real customer or demo footage | Month 3+ |

## 4. Budgets and bidding

LinkedIn's minimum is about **$10/day per campaign** [EST]. At Tier A that means **two campaigns at most**.

### Tier A: USD 700/month (part of the USD 3k plan)
| Campaign | Objective | $/day | ≈ $/mo |
|---|---|---|---|
| `ae_einvoicing_2027 \| LGF \| Finance+IT \| UAE 11-500` | Lead generation (LGF) | 13 | 395 |
| `all_retargeting \| LinkedIn \| site visitors 90d` | Website visits **or** LGF to retargeting pools | 10 | 305 |
| **Total** | | 23 | **700** |

If UAE e-invoicing reaches 60+ LGF leads, or saturates (frequency above 4 in 30 days), switch the LGF campaign to `gccin_navgp_migration` with audience A plus the NAV/GP skills.

### Tier B: USD 3,000/month (part of the USD 10k plan)
| Campaign | Format | ≈ $/mo |
|---|---|---|
| `ae_einvoicing_2027 \| LGF \| Finance+IT \| UAE 11-500` | LGF | 600 |
| `gccin_navgp_migration \| Doc+LGF \| skills NAV/GP \| GCC` | Document Ad + LGF | 400 |
| `in_bc_partner \| LGF \| Finance+IT \| IN metros 51-500` | LGF | 400 |
| `gcc_ax_fo_upgrade \| ABM \| 501+ \| GCC` | Document Ad: AX roadmap | 500 |
| `all_thought_leader \| TLA \| GCC+IN` (register this campaign_id before launch) | Thought Leader Ads | 400 |
| `all_retargeting \| LinkedIn \| site visitors 90d` | Single image + LGF | 400 |
| `gcc_webinar_202701` / `sa_leap_2027` | Event Ads / Conversation Ads | 300 |
| **Total** | | **3,000** |

### Bidding
- **Start on Manual bidding** at the bottom of LinkedIn's suggested range. With small audiences, Maximum delivery overspends on low-quality reach.
- After 15+ leads in a campaign, test **Cost cap** at the observed CPL + 20%.
- Optimisation goal: **Leads** for LGF, **Landing page clicks** for retargeting. Don't use "Reach" or "Impressions".
- Frequency: check weekly. Above 4 in 30 days on a small audience, refresh the creative or widen the audience.

### Benchmarks [EST] (no GCC/India data was found)
- Global B2B CPC is $5.6–10.1 and CPL $79–276. LGF CPL is $50–130.
- **Working estimates:**
  - GCC: CPC $3–8, **LGF CPL $60–180**.
  - India: CPC $1.5–4, **LGF CPL $25–80**.

## 5. Lead Gen Form specification (HubSpot field mapping)

**Form name:** `<campaign_id> | LGF | v1`. One form per campaign_id, so hidden fields stay correct.

**Offer headline** (≤60 characters), e.g. "UAE e-invoicing readiness review for your ERP".

**Details** (≤160 characters), e.g. "Under AED 50M revenue? Appoint your ASP by 31 Mar 2027 and go live 1 Jul 2027. Get a fixed-scope review of your ERP changes."

**Privacy policy URL:** `https://aplicatech.com/privacy`. It must show the real entities before launch.

**Consent checkbox** (custom, optional tick): "I agree to receive emails from Aplica Technologies about Dynamics 365 and related services. I can unsubscribe at any time." Map it to the HubSpot marketing subscription.

**Oman:** if Oman is included, add a second required checkbox: "I consent to my data being transferred outside Oman for processing (HubSpot EU)." **OWNER-CONFIRM with legal.**

**Thank-you:**
- Message: "Thanks. A consultant from our GCC desk will contact you within one business day."
- CTA: "Book a time now" → HubSpot Meetings link (`NEXT_PUBLIC_MEETINGS_URL`) with UTMs `utm_source=linkedin&utm_medium=paid_social&utm_campaign=<id>&utm_content=lgf_thankyou`.

### 5.1 Profile fields (pre-filled)
| LinkedIn field | HubSpot property | Required |
|---|---|---|
| First name | `firstname` | yes |
| Last name | `lastname` | yes |
| Email (work email preferred) | `email` | yes |
| Phone number | `phone` | yes (GCC: WhatsApp follow-up) |
| Company name | `company` | yes |
| Job title | `jobtitle` | yes |
| Country/region | `country` | yes |
| Company size | `company_size_band`, mapped in the HubSpot field mapping: 1–10 and 11–50 → `1_50`; 51–200 → `51_200`; 201–500 → `201_500`; 501–1,000 → `501_1000`; 1,001+ → `1000_plus` | yes |

### 5.2 Custom questions (multiple choice; LinkedIn allows a limited number, assumed 3 [VERIFY])
The option labels map to the **internal values in `hubspot-setup.md` §1c**. Map each label to its internal value in HubSpot's LGF field mapping.

| Question | Label → internal value |
|---|---|
| "Which system runs your finance today?" → `current_erp` | Tally → `tally` · Zoho → `zoho` · QuickBooks → `quickbooks` · SAP Business One → `sap_business_one` · Sage → `sage` · Dynamics NAV → `dynamics_nav` · Dynamics GP → `dynamics_gp` · Dynamics AX → `dynamics_ax` · Odoo → `odoo` · Oracle / NetSuite → `oracle_netsuite` · Excel / no ERP → `excel_none` · Other → `other` |
| "When do you plan to go live with changes?" → `implementation_timeline` | 0–3 months → `0_3_months` · 3–6 months → `3_6_months` · 6–12 months → `6_12_months` · 12+ months → `12_plus_months` |
| (e-invoicing form only) "Annual revenue?" → new property `revenue_band_aed` (**OWNER-CONFIRM**: not in `hubspot-setup.md` yet; create it, or skip the question) | Under AED 50M → `under_50m` · AED 50M or more → `50m_plus` · Not sure → `not_sure` |

### 5.3 Hidden fields (set per form; mapped in HubSpot's LinkedIn LGF field mapping)
| Hidden field name | Value (example) | HubSpot property |
|---|---|---|
| `lead_campaign_id` | `ae_einvoicing_2027` | `lead_campaign_id` |
| `target_market` | `UAE` for UAE-only forms, `India` for India forms. **Leave it out on GCC-combined forms**: there's no "GCC" option, so the owner sets it from `country` during triage. | `target_market` |
| `product_interest` | e-invoicing → `e_invoicing_compliance`; NAV/GP/AX → `upgrade_migration`; BC → `business_central`; AX ABM → `finance_operations` | `product_interest` |
| `lead_form_type` | `linkedin_lgf` (an option listed in `hubspot-setup.md`) | `lead_form_type` |
| `lt_utm_source` | `linkedin` | `lt_utm_source` |
| `lt_utm_medium` | `paid_social` | `lt_utm_medium` |
| `lt_utm_campaign` | `ae_einvoicing_2027` | `lt_utm_campaign` |
| `lt_utm_content` | `lgf_<creative_name>` | `lt_utm_content` |

- **Don't map hidden fields to `ft_*`**, because that would overwrite the first touch of existing contacts. Add a HubSpot workflow, *"If `ft_utm_source` is unknown, copy the `lt_*` values to `ft_*`"*. On Starter that's 1 simple workflow per form, which is fine; otherwise do it in the weekly hygiene step.
- **Option values must match the website forms exactly.** The single source is `hubspot-setup.md` §1c. If it changes, update this section.

### 5.4 Lead handling
- LGF leads sync to HubSpot in near real time. The **1-hour speed-to-lead SLA** applies to them like website leads; route by `target_market`.
- Review LGF lead quality weekly using the `disqualification_reason` property. LGF junk often looks like personal emails or students; ask for work email.

## 6. Creative starters (claims limited to: Microsoft CSP partner, Dubai & Bengaluru offices, fixed-scope proposals, compliance in scope, dated public facts)

| Campaign | Intro text (≤150 chars shown) | Headline (≤70) | CTA |
|---|---|---|---|
| UAE e-invoicing LGF | "Under AED 50M revenue? UAE e-invoicing means appointing an ASP by 31 Mar 2027 and going live on 1 Jul 2027. Is your ERP ready?" | "Get a fixed-scope e-invoicing readiness review for your ERP" | Request a review / Download |
| NAV/GP Document Ad | "Dynamics NAV 2018 extended support ends 11 Jan 2028. GP support ends 31 Dec 2029. Here's how to plan the move to Business Central." | "NAV & GP to Business Central: migration guide" | Download |
| AX ABM | "Still on Dynamics AX 2012? It has been out of extended support since January 2023. See a phased path to Dynamics 365 F&O." | "AX 2012 to Dynamics 365 Finance & Operations roadmap" | Learn more |
| India BC LGF | "Outgrown Tally? Business Central brings finance, inventory and GST e-invoicing into one cloud ERP. Our delivery centre is in Bengaluru." | "Get a fixed-scope Business Central proposal" | Request a proposal |
| Retargeting | "Microsoft CSP partner with offices in Dubai and Bengaluru. Talk to a Dynamics 365 consultant about your project." | "Book a consultation with Aplica" | Book now |

Use 1200×627 or 1080×1080 images, with office or team photos or simple typographic cards. **No Microsoft logos**, unless official partner artwork and a verified designation (`credentials.solutionsPartnerVerified`). Run **2 creatives per campaign**, and replace any creative whose CTR is below 0.4% after 5,000 impressions [EST].

## 7. Reporting

- Weekly: spend, impressions, CTR, CPC, LGF open rate, LGF completion rate, leads, CPL, frequency.
- Bi-weekly: from HubSpot, MQL rate and SQL by `lead_campaign_id` with `lead_form_type = linkedin_lgf`.
- Looker Studio: LinkedIn has no free native connector. Use the weekly CSV export into the "LinkedIn cost" tab of the reporting sheet (see `reporting/looker-studio-spec.md`).
