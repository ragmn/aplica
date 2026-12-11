# Microsoft Advertising plan (P1): import from Google Ads

**Status:** draft, 2026-12-08. Import at **L+14**, after Google has run 2 weeks with clean negatives.
- **Budget:** 10–15% of Search spend. Tier A is **USD 250/mo**; Tier B is **USD 900/mo**.
- **Why:** Dynamics 365 buyers work on Windows/Edge desktops, and Microsoft Search ads also show on Bing and Microsoft Copilot surfaces. Volume in the GCC and India is small [EST], and CPCs are often 20–40% lower than Google [EST].

Items marked **[VERIFY]** need checking in the Microsoft Advertising UI.

---

## 1. Account setup

- [ ] Create the account in **USD**, time zone **(GMT+04:00) Abu Dhabi, Muscat**, to match Google. The billing entity is the same as for Google (OWNER-CONFIRM).
- [ ] **Advertiser identity verification**: complete it before launch.
- [ ] **Auto-tagging of Microsoft Click ID (msclkid): ON** (Account settings).
- [ ] **UET tag** goes in through GTM (owned by the lead dev), consent-gated the same way as Google. Turn on **Enhanced conversions** for UET and pass the hashed email from `generate_lead` user data.
- [ ] Set up these conversion goals:
  - `Lead – website form`: UET custom event, action `generate_lead`. Count: one. Window 30 days.
  - `Meeting booked`: event `book_meeting`.
  - `WhatsApp click`: secondary, excluded from "Conversions".
- [ ] **Offline conversions:** HubSpot has no native Microsoft Ads lifecycle sync [VERIFY]. Instead:
  1. Create an offline conversion goal `HubSpot SQL` (and `HubSpot MQL`).
  2. Upload monthly (bi-weekly once volume justifies it) a CSV of contacts with `msclkid` (from `ft_msclkid` / `lt_msclkid`), the conversion name, the stage-change time and the value.
  3. Uploads must happen within 90 days of the click.
- [ ] Link the account to **Microsoft Clarity**. This is optional.
- [ ] Claim the site in **Bing Webmaster Tools** and turn on IndexNow (the SEO track owns this). It helps both organic Bing/Copilot and quality.

## 2. Google Import settings (Import › Google Ads import)

| Setting | Value |
|---|---|
| Campaigns | All 8 Search campaigns from `google-ads/campaigns.csv`. **Not Demand Gen**, and not PMax (we have none). |
| What to import | New, updated and deleted items |
| Bids and budgets | Import, then **set the budgets by hand** using the table in §4. Don't let the Google budgets copy over. |
| Location targets | Import. Then **set the location option** to "People **in** your targeted locations" (not "people in or who show interest"), and check it on every campaign. |
| Ad schedules and bid adjustments | Import |
| Negative keywords and shared lists | Import (`ERP-Universal`, `Brand-Hygiene` and the campaign negatives) |
| Ads, assets/extensions | Import. Microsoft converts sitelinks, callouts and structured snippets. **Call assets:** check the number and whether call forwarding works per country [VERIFY]. |
| **Final URL suffix** | Import, then **find and replace** `utm_source=google` → `utm_source=bing` and `{creative}` → `{AdId}`. If the import dialog's find-and-replace option isn't available [VERIFY], change it per campaign afterwards in Editor or bulk edit. **Check that the AX ad group override (`utm_campaign=gcc_ax_fo_upgrade`) survived.** |
| Tracking template | None |
| Language | Microsoft still has language targeting: set **English** on every ad group |
| **Scheduled import** | Weekly, Monday 06:00. **Untick** these so Microsoft-specific changes aren't overwritten: bids, budgets, bid adjustments, ad group-level LinkedIn profile adjustments, negative keywords added in Microsoft, and the location option. |
| Bid strategy | Import as **Manual CPC with Enhanced CPC** for the first 30 days, or **Maximize clicks** with the same caps as Google. Microsoft's volume is too low for Max Conversions at the start. Switch to **Maximize conversions** once there are 15+ conversions in 30 days in a campaign. |

## 3. Microsoft-specific settings

- **Ad distribution:** start with **Microsoft sites and select traffic (owned and operated)**. This includes Bing, MSN, Edge and Copilot placements [VERIFY that Copilot is included]. Test syndicated search partners in month 2, using a website-exclusion list.
- **Microsoft Audience Network:** **exclude it** from Search campaigns. Set the Audience network bid adjustment to −100%, or opt out in campaign settings.
- **Brand campaign:** keep it running. Bing brand CPCs are very low.
- **Copilot / AI placements:** if the UI offers "Performance Max" or "Copilot-generated assets", leave them **OFF** for 60 days, for the same reasons as in Google.
- **Auto-generated assets and Auto-apply recommendations:** OFF.

### 3.1 LinkedIn profile targeting: bid adjustments

On Search campaigns, LinkedIn profile targeting only supports **bid adjustments**, not "target only". New profile targets get a default **+15%**; override it on purpose. **Job seniority** targeting was added in June 2026 (10 levels, about 29 markets). **Check eligibility for AE, SA and IN in the UI [VERIFY]**. If a market isn't eligible, skip it there.

| Dimension | Values | Bid adjustment |
|---|---|---|
| Job function | Finance; Information Technology; Operations; Purchasing | **+30%** |
| Job function | Human Resources; Education | **−50%** (job seekers and students) |
| Job seniority | Director; VP; CXO; Owner; Partner | **+40%** |
| Job seniority | Entry; Training; Unpaid | **−60%** |
| Company size | 201–500, 501–1,000, 1,001–5,000 | **+20%** |
| Company size | 1–10 | **−30%** (except the UAE e-invoicing campaign: 0%) |
| Company | Microsoft; known Dynamics 365 partners (same list as LinkedIn `excl_competitors_and_self`) | **−90%** (Search can't fully exclude them) |
| Industry | Manufacturing; Wholesale; Retail; Construction; Logistics; Food & Beverages | **+15%** |

**Audience (native) ads:** "Target and bid" on LinkedIn profiles has been available since Oct 2026 [VERIFY in UI]. This only matters if the Audience Network is tested later. It isn't used at launch.

## 4. Budgets (USD per day)

| Campaign | Tier A ($250/mo) | Tier B ($900/mo) |
|---|---|---|
| Brand – All [all_brand] | 0.50 | 1.00 |
| UAE – High intent [ae_bc_partner] | 1.50 | 5.00 |
| UAE – E-invoicing 2027 [ae_einvoicing_2027] | 2.00 | 6.00 |
| KSA – High intent (EN) [sa_d365_partner] | 1.00 | 4.00 |
| GCC Other – High intent [gcc_d365_partner] | 0.50 | 1.50 |
| India – High intent (metros) [in_bc_partner] | 1.00 | 3.50 |
| India – Tally upgrade [in_tally_bc] | 0.50 | 2.50 |
| Migration – NAV/GP/AX (GCC+IN) [gccin_navgp_migration] | 1.25 | 6.00 |
| **Total/day (≈/mo)** | **8.25 (≈ $250)** | **29.50 (≈ $900)** |

If a campaign spends less than 50% of its budget for 2 weeks running (very likely in the GCC), move that budget to the campaign with the lowest cost per lead, and keep Brand funded.

## 5. Routine

- **Weekly:**
  - Search terms report: add negatives in **Microsoft**. They aren't overwritten if you unticked negatives in the scheduled import.
  - Check the import log for errors.
  - Check that utm_source is still `bing` on a sample of URLs.
- **Monthly:**
  - msclkid offline conversion upload from the HubSpot export.
  - Review the LinkedIn profile performance report (Reports › Demographics/Profile) and tune the adjustments.
- **Day 45:** if Microsoft's cost per SQL beats Google's in a market, shift up to 10% of that market's Google budget to Microsoft.
