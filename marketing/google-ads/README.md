# Google Ads build: GCC and India Search (launch pack)

Status: **draft, every campaign is Paused.** Prepared 2026-12-08. Do not enable anything until the prerequisites in `../paid-media-plan.md` §7 are complete: conversion tracking recording, LPs live, advertiser verification done.

All CPC, CPL and volume figures here are **UNVERIFIED estimates** from agency blogs. Check them in Keyword Planner before you set final budgets (see §6).

---

## 1. Files

| File | What it holds | Import route |
|---|---|---|
| `campaigns.csv` | 8 Search campaigns: settings, Tier A daily budget (USD), Max Clicks CPC cap, Final URL suffix with UTMs | Editor › Account › Import › From file |
| `ad-groups.csv` | 28 ad groups. Ad groups whose landing page doesn't exist yet are imported **Paused**. | Same |
| `keywords.csv` | 210 positive keywords, **Exact and Phrase only** | Same |
| `negatives-shared.csv` | Shared lists **ERP-Universal** (all non-brand campaigns) and **Brand-Hygiene** (Brand campaign only) | Editor › Shared library › Negative keyword lists, then import |
| `negatives-campaign.csv` | Campaign-level negatives: brand terms in non-brand campaigns, plus routing negatives that keep migration, e-invoicing, Tally and geo queries in the right campaign | Same as keywords |
| `responsive-search-ads.csv` | One RSA per ad group, 11–15 headlines (≤30 chars) and 4 descriptions (≤90 chars). The geo/offer headline is pinned to position 1. | Same |
| `sitelinks.csv`, `callouts.csv`, `structured-snippets.csv` | Campaign-level assets | Same |
| `ad-schedule.csv` | Schedules per market in the account time zone (GST), with bid adjustments | Same, or enter by hand (see §2) |
| `locations.csv` | Country and Indian metro targets, plus the Migration India bid adjustment | Same |

**Naming:** every campaign name ends with its `campaign_id` in brackets, e.g. `UAE – E-invoicing 2027 [ae_einvoicing_2027]`. Looker Studio extracts the ID with `REGEXP_EXTRACT(Campaign, "\\[(.*)\\]")`, so **never remove the bracket suffix**. The IDs match `../campaign-registry.csv`, the Contentful `campaignId`, the HubSpot Campaign and `utm_campaign`.

**Regenerating:** the CSVs were produced by a generator script that checks the character limits. If you edit copy by hand, re-check the limits: Editor flags anything over length when you import.

**Columns marked "not imported":** `Comment (not imported)` in `ad-groups.csv`, `Reason (not imported)` in `negatives-campaign.csv`, `Day / Start time / End time / Local market time` in `ad-schedule.csv`, and `OWNER-CONFIRM optional headline (do not import)` in the RSA file. They are notes for people. When Editor shows the column-mapping screen, set them to **Don't import**, or delete those columns before you import.

## 2. Import order (Google Ads Editor 2.x)

1. **Download the account** in Editor. If Editor asks for an EU political ads declaration on new campaigns, choose "doesn't contain EU political ads".
2. `campaigns.csv`. After import, check that Networks shows **Google Search only**: Search Partners off, Display off.
3. `locations.csv`. Country IDs are Google geo-target criteria IDs (AE 2784, SA 2682, QA 2634, OM 2512, KW 2414, BH 2048, IN 2356). Indian metros are listed by canonical name and left for Editor to resolve. Check that each one resolves to the **city**, not a region of the same name.
4. `ad-groups.csv`, then `keywords.csv`, then `responsive-search-ads.csv`.
5. `negatives-shared.csv`. Create the lists, then **attach them to campaigns** (Editor › Shared library › Negative keyword lists › Campaigns):
   - `ERP-Universal`: all campaigns **except** `Brand – All`.
   - `Brand-Hygiene`: `Brand – All` only.
6. `negatives-campaign.csv`. Leave Ad Group blank so they apply at campaign level.
7. `sitelinks.csv`, `callouts.csv`, `structured-snippets.csv`.
8. `ad-schedule.csv`. The `Ad Schedule` column uses Editor's `(Day[HH:MM-HH:MM])` format. If your Editor version rejects it, enter the rows by hand under Campaign › Ad schedule. There are at most 6 slots per day, and every slot fits that.
9. **Post changes** with everything still Paused. Run the account-level checks in §3 in the web UI.

> Column names follow Editor's CSV export conventions. Editor versions differ slightly, e.g. `Maximum CPC bid limit` vs `Max CPC Bid Limit` and `Targeting method`. Editor shows a mapping preview before it commits anything. If a column doesn't map, map it by hand or set that value in the UI (§3).

## 3. Settings to set or check in the Google Ads web UI (Editor can't set these, or does so unreliably)

| Setting | Value | Where |
|---|---|---|
| Account time zone | (GMT+04:00) Dubai. **It can't be changed after the account is created**, so check it before building. | Admin › Account settings |
| Account currency | The CSV budgets and caps are in **USD**. If the account bills in AED or INR, convert them (×3.6725 for AED; use the day's rate for INR) before import. | — |
| **Location options** | **Presence: "People in or regularly in your included locations"** on every campaign. Never "Presence or interest". | Campaign › Settings › Locations › Location options |
| Language | Search language targeting was removed (Sep–Nov 2026), so there's nothing to set. Ads, keywords and LPs are **English only**. Add Arabic campaigns only once Arabic LPs exist. | — |
| **Auto-tagging (gclid)** | **ON.** It runs alongside the UTM Final URL suffix. Don't turn it off. | Admin › Account settings › Auto-tagging |
| Final URL suffix | Already set per campaign in the CSV. The AX ad group overrides it with `utm_campaign=gcc_ax_fo_upgrade`. Check this survived the import. | Campaign / Ad group › Settings |
| **Conversion goals** | Primary: `Lead – Website form (generate_lead)` and `Lead – Meeting booked (book_meeting)`. Secondary (observe only): `click_whatsapp`, `click_call`, `lead_magnet_download`. Later primary: HubSpot `MQL` and `SQL`, once 30+ a month are syncing. **Use campaign-level goals and turn "Use account default" off** so each campaign only optimises on the qualified actions. | Goals › Conversions; Campaign › Goals |
| **Enhanced Conversions for Leads** | ON. Source: Google tag (GTM user-provided data on `generate_lead`) plus the HubSpot connection. Accept the customer data terms. | Goals › Settings › Enhanced conversions for leads |
| **HubSpot connection** | Connect this Ads account **directly, not through an MCC**: HubSpot's form/lifecycle sync doesn't work through a manager account. Create the HubSpot ad conversion events defined in `../hubspot-setup.md` §6: `MQL` = 50, `SQL` = 300, `Meeting booked` = 150 (fixed USD values, OWNER-CONFIRM). Import them as **Secondary**. **Don't make both the GTM `book_meeting` action and the HubSpot "Meeting booked" event Primary**, because that double-counts. Keep one Primary (GTM, which is faster) and the other Secondary. | HubSpot › Marketing › Ads › Events |
| **Offline import** | **Don't build** Google Ads API offline click import, which closed to new adopters on 15 Jun 2026. Use HubSpot's native sync. Fall back to **Data Manager** or a manual **UI upload** (gclid / hashed email CSV). | — |
| **Account-level negatives** | Add the terms that are irrelevant everywhere, Brand included: `jobs`, `careers`, `salary`, `vacancy`, `free download`, `crack`, `torrent`. Don't put brand terms (`aplica`) here: account-level negatives apply to every campaign and would block the Brand campaign. Brand negatives stay at campaign level (`negatives-campaign.csv`). | Admin › Account settings › Negative keywords |
| **Brand exclusions** | When AI Max or PMax are switched on (not before day 60), add a brand list containing "Aplica Technologies" as an exclusion on every non-brand campaign. | Shared library › Brand lists |
| AI Max for Search | **OFF for at least 60 days.** | Campaign › Settings |
| Performance Max | **Don't create one for at least 60 days**, and only once the criteria in `../paid-media-plan.md` §4.4 are met. | — |
| Auto-applied recommendations | **Turn all of them OFF**, especially "Add new keywords", "Use broad match", "Upgrade to AI Max" and "Bidding". | Recommendations › Auto-apply |
| Search Partners / Display expansion | OFF (already set in the CSV; check it). | Campaign › Networks |
| Assets: call | Add a call asset per campaign with a **Google forwarding number**, using the number from `data/company.ts` → `offices.uae.phoneE164` for GCC and `offices.india.phoneE164` for India. **OWNER-CONFIRM:** the numbers aren't final yet. Use the same schedule as the campaign. | Assets › Calls |
| Assets: WhatsApp/message | Test availability per country in the UI. Use `offices.*.whatsapp`. OWNER-CONFIRM. | Assets |
| Assets: lead form | **OFF at launch.** It brings a high junk rate and no qualification. | — |
| Assets: image, business name, logo | Upload the logo (`/logo.png`) and the business name "Aplica Technologies". Image assets: 1.91:1 and 1:1 office or team photos only. **No Microsoft logos** unless they are official partner artwork and the designation is verified. | Assets |
| Auto-generated assets | Dynamic sitelinks and dynamic callouts: **OFF** until claims are settled, because Google can lift unverified claims from the site. | Campaign › Assets › Automated assets |
| Advertiser verification + billing entity | Must be complete before ads can serve without limits. | Billing / Advertiser verification |
| Audiences | Add (Observation) audiences to every campaign so remarketing lists start filling: All visitors 90d, LP visitors 30d, Converters 180d, HubSpot MQL Customer Match list (once policy-eligible). | Audiences |

## 4. Campaign map and URLs

| Campaign | campaign_id | Final URL(s) | Tier A $/day | Tier B $/day | Max Clicks cap (Tier A) |
|---|---|---|---|---|---|
| Brand – All | `all_brand` | `https://aplicatech.com/` | 2.00 | 3.30 | $1.50 |
| UAE – High intent | `ae_bc_partner` | `/lp/business-central-partner-uae`; F&O and CRM ad groups → `/solutions/dynamics-365-finance-operations`, `/solutions/dynamics-365-crm` (**Paused until those pages return 200**) | 11.50 | 26.30 | $6.00 |
| UAE – E-invoicing 2027 | `ae_einvoicing_2027` | `/lp/uae-e-invoicing-dynamics-365` (the AED 50M+ "Rescue" ad group is Paused: enable it only if the LP has a rescue variant, and end it by 31 Mar 2027) | 13.00 | 29.60 | $5.00 |
| KSA – High intent (EN) | `sa_d365_partner` | `/saudi-arabia` country hub (no KSA LP in the first 6). ZATCA ad group → repoint to `/solutions/zatca-vat-e-invoicing` when it's live | 15.00 | 36.20 | $4.00 |
| GCC Other – High intent | `gcc_d365_partner` | `/qatar`, `/oman`, `/kuwait`, `/bahrain` hubs | 5.00 | 9.90 | $5.00 |
| India – High intent (metros) | `in_bc_partner` | `/lp/business-central-partner-india` (F&O ad group Paused → `/solutions/dynamics-365-finance-operations`) | 6.50 | 16.40 | $2.50 |
| India – Tally upgrade | `in_tally_bc` | `/lp/tally-to-business-central` | 5.00 | 13.20 | $2.00 |
| Migration – NAV/GP/AX (GCC+IN) | `gccin_navgp_migration` (AX ad group: `gcc_ax_fo_upgrade`) | `/lp/nav-gp-to-business-central`; AX → `/lp/ax-to-dynamics-365-finance-operations` | 6.50 | 26.30 | $6.00 |
| **Total** | | | **64.50 (~USD 1,960/mo)** | **161.20 (~USD 4,900/mo)** | |

Tier A matches the Google line of the USD 3k plan (UAE 750 / KSA 650 / India 350 / GCC-other + Brand 200). Because ZATCA Wave 25 was demoted, KSA's share is split between KSA High intent and the Migration campaign, which also serves KSA's legacy NAV/AX base.

**PRE-LAUNCH URL CHECK:** every Final URL and sitelink URL must return HTTP 200 on production, with the right market copy, before you enable its ad group. Country hubs (`/saudi-arabia`, `/qatar`, `/oman`, `/kuwait`, `/bahrain`) and `/solutions/*` pillars are planned pages. If one isn't live, point the ad group at `/contact` temporarily or keep it paused. **Never send paid traffic to a page with UK/EU copy.**

**UTMs:** `utm_source=google&utm_medium=cpc&utm_campaign=<campaign_id>&utm_term={keyword}&utm_content={creative}`. `{creative}` is the ad ID. Rules are in `../utm-conventions.md`. The site's attribution cookies store these together with gclid/gbraid/wbraid.

**Ad schedule logic** (account time zone GST, UTC+4):
- **UAE** (weekend Sat–Sun): Mon–Thu 08–20 at 0%, Fri 08–13 at 0%, Fri 13–20 at −30%, Sat–Sun 09–18 at −40%, weekday evenings 20–23 at −50%.
- **KSA** (UTC+3, weekend Fri–Sat): Sun–Thu 09–22 GST (08–21 local) at 0%, Fri–Sat at −50%.
- **GCC other:** Sun–Thu 08–22 at 0%, Fri–Sat at −50%.
- **India** (IST = GST + 1:30): Mon–Sat 07:30–18:30 GST (09:00–20:00 IST) at 0%, Sun at −50%.
- **Migration** (mixed markets): every day 07:30–22:00, no adjustments. Split by location after 4 weeks of data.
- **Brand:** 24/7.
- Review the off-hours reductions after 4 weeks.
- **Ramadan (about 8 Feb – 9 Mar 2027, approximate):** move GCC schedules to roughly 10:00–15:00 and 21:00–01:00 local. See the plan.

## 5. Bidding plan

| Phase | When | Strategy | Rules |
|---|---|---|---|
| 1. Learn | Days 1–14 | **Maximize Clicks with the max CPC cap** from the CSV | Daily search-term review. Raise the cap 15–20% if impression share lost to rank is over 50% and CTR is at least 5%. |
| 2. Convert | Day 15 onwards, once `generate_lead` has recorded cleanly for 7+ days | **Maximize Conversions** (primary goals: form lead + meeting booked) | Don't change budget or bid strategy more than once a week. Allow 7–10 days of learning. |
| 3. Target | Once a campaign has **30+ conversions in 30 days** | **Target CPA**, starting about 20% above the observed 30-day CPA | Tighten by 10% at most every 2 weeks. |
| 4. Value | Once HubSpot MQL/SQL sync records **30+ events a month** | Make `MQL` and `SQL` the primary goals, then **Maximize conversion value / tROAS** | Use the values defined in `../measurement-plan.md` §5 and `../hubspot-setup.md` §6: website form lead = dynamic value from the dataLayer; Meeting = 150; MQL = 50; SQL = 300 (USD, fixed, OWNER-CONFIRM). Starter lifecycle events are fixed-value only. Calibrate to win rate × deal size after 90 days. When MQL/SQL become Primary, demote the form lead to Secondary so a lead isn't counted twice. |

- Low-volume campaigns (GCC Other, Brand) may never reach phase 3. Leave them on Max Conversions or Max Clicks.
- **PMax and AI Max stay off for 60+ days.** Before considering them you need: bot protection live, MQL/SQL offline sync working, 30+ SQL-quality conversions a month, brand exclusions and account-level negatives in place, and URL expansion off.
- **Lead form assets stay off.**

## 6. Keyword Planner validation (do this before launch)

1. Keyword Planner › "Get search volume and forecasts". Paste `keywords.csv` filtered by campaign. Set the locations to match `locations.csv` and the network to Google only.
2. Record the avg. monthly searches and the low/high top-of-page bid for each keyword in a "KP check" tab of the registry sheet.
3. **Pause** any keyword showing "–" or under 10 searches a month (it would get "Low search volume" status anyway). Keep it if it's core to an LP message.
4. Set each campaign's Max Clicks cap at about the **median top-of-page high bid** for its exact-match core terms.
5. Re-run the plan's lead maths: clicks/day = budget ÷ CPC; leads = clicks × 4% LP CVR. If a campaign gets fewer than 3 clicks a day, merge it, or move its budget to UAE E-invoicing or Migration.

**Per-market CPC estimates. All UNVERIFIED, so replace them with Keyword Planner data:**

| Market | Working CPC range (D365/ERP partner terms) | Source signal | Expected CPL at 4–7% LP CVR [EST] |
|---|---|---|---|
| UAE | $4–12 (generic ERP $5–8; compliance $3–8) | "erp software uae" ≈ $5.68 (Semrush via digital-rocket, Nov 2026); AED 18–60 B2B software (bigalc.ae) | $80–250 |
| KSA (EN) | $2.5–8 | SAR 8–30 professional services (182adflow) | $50–180 |
| Qatar / Oman / Kuwait / Bahrain | $3–9, very low volume | No data found | $80–200 |
| India | ₹80–350 ($1–4) | ₹50–300 (codingclave), ₹80–400 (upGrowth, Sep 2026) | $25–90 |

Volumes are small: "erp software uae" is about 590 searches a month. Expect several ad groups to show "Low search volume".

## 7. Daily search-term routine (weeks 1–2 daily, then Mon and Thu)

1. Open Insights & reports › Search terms, last 1–3 days, all campaigns, sorted by cost.
2. For every term with clicks, decide:
   - **Irrelevant** (jobs, training, exam codes, students, software downloads, portal logins, Tally pricing, other countries): add it as a negative. If it's universal, put it in `ERP-Universal` as phrase or broad; if it's campaign-specific, add it to that campaign as phrase or exact.
   - **Relevant but in the wrong campaign:** add a routing negative so it lands in the campaign whose LP matches.
   - **Relevant and converting, or 2+ clicks with good engagement:** add it as an Exact keyword in the right ad group.
3. Check the **"Other search terms"** share. If it's above 40% of cost, tighten the phrase keywords.
4. Check that no ad or asset is **Disapproved** or **Limited**. Misrepresentation flags usually mean an unsubstantiated claim on the LP.
5. Write a line in the change log (sheet tab "Ads changelog": date, campaign, change, reason).
6. Weekly: review Auction insights and the Assets report (pause "Low" headlines once they have 2,000+ impressions), and check the conversion-goal status shows "Recording".

## 8. Copy rules applied (keep them when editing)

- **Allowed claims only:**
  - Microsoft CSP partner
  - offices in Dubai and Bengaluru
  - fixed-scope proposals
  - GCC/India compliance in scope (ZATCA, UAE e-invoicing, GST)
  - dated public facts: NAV 2018 extended support ends **11 Jan 2028**; GP support ends **31 Dec 2029**; AX 2012 R3 unsupported since **Jan 2023**; UAE e-invoicing for businesses under AED 50M: ASP by **31 Mar 2027**, go-live **1 Jul 2027**; AED 50M+ go-live **1 Jan 2027**; Oman Fawtara **1 Apr 2027** (above OMR 5M) and **1 Oct 2027** for the rest; India: AATO ₹10 Cr+ must upload e-invoices to the IRP within 30 days.
- **Not used:**
  - "Solutions Partner" (until `credentials.solutionsPartnerVerified` is true)
  - "200+ go-lives" or "18 years" (OWNER-CONFIRM column only)
  - "#1", "best", "guaranteed", "certified", "100%", "zero data loss"
  - "Microsoft 365"
  - GBP or EUR
- **ZATCA Wave 25 isn't used as a hook.** The KSA ZATCA ad group targets **existing NAV/AX/legacy ERP users** who need a ZATCA-ready upgrade.
- **Competitor trademarks:** never in ad text. A competitor/alternative campaign (SAP B1, Odoo, NetSuite) is a month-2 option, not part of this pack.
