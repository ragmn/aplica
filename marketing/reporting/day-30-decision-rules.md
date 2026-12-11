# Day-30 decision rules (written before launch, do not move the goalposts)

Agreed before launch: **[date] by [Marketing lead] and [Sales lead]** (OWNER-CONFIRM names).

These rules decide what to **fix, push, scale or cut** after 30, 45, 60 and 90 days of paid traffic. Lead volume will be low: Tier A expects about 18–35 leads a month across **all** campaigns (ESTIMATE). That's far too few to compare conversion rates between pages with statistical confidence. So:
- **Days 1–30:** judge on **leading indicators**, using the sample-size rules in §2.
- **Day 45 onwards:** reallocate on **cost per SQL** (§5).
- **Revenue:** judge at months 6–12 (ERP cycles run 3–9 months, ESTIMATE).

Data comes from the Looker Studio "Lead Performance" report (`looker-studio-spec.md`) and the HubSpot lifecycle export.

---

## 1. Leading-indicator thresholds

| # | Metric | Definition | Target | Minimum sample before judging | Owner |
|---|---|---|---|---|---|
| 1 | **Search CTR** | Clicks ÷ impressions, per campaign and ad group (Google and Microsoft) | **≥ 5%** (brand ≥ 15%) | 1,000 impressions | Marketing |
| 2 | **LP conversion rate** | `generate_lead` ÷ sessions landing on the LP (paid only) | **≥ 4%** | 200 sessions **and** see §2 | Marketing |
| 3 | **Form start rate** | `form_start` ÷ LP sessions | ≥ 10%; if below, the above-the-fold offer or page speed is the problem | 100 sessions | Marketing |
| 4 | **Form completion** | `generate_lead` ÷ `form_start` | ≥ 35%; if below, the form is too long or errors (check `form_error`) | 30 form starts | Dev + Marketing |
| 5 | **Junk rate** | Leads whose `disqualification_reason` is `spam`, `student_training`, `job_seeker`, `vendor_partner`, `wrong_market` or `duplicate`, ÷ all leads | **< 20%** | 20 leads (and see §2: at 20 leads the CI is ±18 pts) | Sales |
| 6 | **Speed to lead** | Share of leads with a first sales touch (call, WhatsApp or email logged in HubSpot) **within 1 business hour** | **≥ 60%** (aim for 80%) | 10 leads | Sales |
| 7 | **MQL share within 14 days** | Leads that reach MQL within 14 days of creation ÷ leads created in that cohort | ≥ 40% (ESTIMATE; recalibrate at day 60) | 15 leads in the cohort | Sales + Marketing |
| 8 | **Cost per engaged session** | Ad cost ÷ GA4 engaged sessions (≥ 10 s, or 2+ pages, or a key event) on the LP | UAE/KSA/GCC ≤ $15; India ≤ $5 (ESTIMATE; set from week-2 data) | 100 sessions | Marketing |
| 9 | Meetings booked | `book_meeting` events plus meetings logged in HubSpot | ≥ 1 per $750 spend (ESTIMATE) | — | Sales |
| 10 | Conversion tracking health | Ads conversion status "Recording", and GA4 `generate_lead` within ±10% of HubSpot new contacts with `lead_campaign_id` set | Match | Weekly | Dev |

**Rule 10 overrides the rest.** If tracking is broken, fix it first and don't judge anything on the affected days.

## 2. Sample size: a simple rule of thumb

Conversion rates from small samples are noisy. Use the **95% Wilson interval** (the Looker formula is in `looker-studio-spec.md` §5). Quick reference:

| Observed | Sessions (n) | Conversions (x) | 95% range for the true CVR |
|---|---|---|---|
| 4% | 50 | 2 | 1.1% – 13.5% |
| 4% | 100 | 4 | 1.6% – 9.8% |
| 4% | 200 | 8 | 2.0% – 7.7% |
| 4% | 400 | 16 | 2.5% – 6.4% |
| 2% | 200 | 4 | 0.8% – 5.0% |
| 8% | 200 | 16 | 5.0% – 12.6% |
| 0% | 75 | 0 | 0% – 4.9% |
| 0% | 150 | 0 | 0% – 2.5% |

**Decision rules:**
1. **Don't call a page a "winner" or "loser" until it has at least 10 conversions *or* 200 sessions.** Before that, label it "too early".
2. **Below target:** only when the **upper** bound of its interval is below the target (e.g. CVR upper bound < 4%).
3. **Above target:** only when the **lower** bound is above the target.
4. **Zero conversions:** use the rule of three. With 0 conversions in n sessions, the true rate could still be as high as about **3/n**. So 0 leads from 75 sessions does **not** prove the page fails a 4% target. 0 from 150 sessions does (upper bound ≈ 2.5%).
5. **Comparing two pages or variants:** treat them as different only if their 95% intervals **don't overlap**. With our volumes, A/B tests mostly detect differences of 2× or more. Run them in **Google Ads Experiments** (50/50 traffic split) for at least 4 weeks or 20 conversions per arm, whichever comes later.
6. **CTR:** 1,000 impressions at 5% CTR gives a range of about 3.8–6.5%. Judge CTR only at the ad-group level once it has 1,000 impressions.
7. **Rates from fewer than 20 leads** (junk rate, MQL share): treat them as directional. 4 junk leads out of 20 (20%) has a range of 8–42%. Read the actual disqualification reasons instead of the percentage.

## 3. Page quadrant logic (paid LPs and top organic entry pages)

Two axes, computed over the last 30 days:
- **Traffic:** "High" = ≥ 300 sessions in 30 days (or ≥ the median of paid LPs if that is lower). "Low" = below.
- **Conversion:** "High" = Wilson **lower** bound ≥ 3% *or* point CVR ≥ 4% with ≥ 10 conversions. "Low" = Wilson **upper** bound < 4%. "Unknown" = everything else; leave it in place and wait.

| | **High CVR** | **Low CVR** |
|---|---|---|
| **High traffic** | **SCALE.** Raise its budget, add keywords and LinkedIn audiences, build a variant for another market | **FIX.** The traffic is there but the page doesn't convert. Check message match vs the keyword or ad, the hero offer, form length, speed (LCP < 2.5 s), proof, and WhatsApp CTA. Fix within 1 week, then re-measure for 2 weeks. |
| **Low traffic** | **PUSH.** Converts but is starved. Raise bids or caps, widen match/locations within the market, add sitelinks pointing to it, promote via LinkedIn/email; for organic pages, add internal links | **CUT.** Pause the ads pointing to it and move the budget. Keep the page live if it ranks organically. |

**Quality overlay:** a page in SCALE or PUSH whose **junk rate is ≥ 30%** (with ≥ 10 leads) moves to **FIX**: add a qualifier field (revenue band, users, timeline) or tighten the keywords.

## 4. Campaign-level rules (Google and Microsoft Search)

| Trigger | Action |
|---|---|
| Ad group CTR < 3% after 1,000 impressions | Rewrite the RSA headlines (check the asset report). Check search terms for irrelevant matches. |
| Ad group with 50+ clicks and CPL > 2× the market average | Pause the ad group, or move its keywords to exact only |
| Keyword with 30+ clicks, 0 leads, CVR upper bound < 4% | Pause the keyword |
| "Low search volume" or no impressions after 14 days | Remove the keyword, or merge the ad group |
| Campaign spends < 50% of budget for 14 days | Lower its budget; move the rest to the campaign with the best cost per engaged session |
| Search impression share lost to rank > 50% **and** CTR ≥ 5% **and** CVR ≥ 4% | Raise the Max Clicks cap by 15–20%, or switch to Max Conversions if eligible |
| Conversion-tracking gap > 10% vs HubSpot | Fix tracking before you change any bids |

## 5. Reallocation rule (from day 45, every 2 weeks)

1. Rank each **market × campaign** (and each channel: Google, Microsoft, LinkedIn) by **cost per SQL** over the trailing 45 days.
   - Use it only for rows with **≥ 3 SQLs**.
   - For rows with fewer, use **cost per MQL** (≥ 5 MQLs).
   - Below that, use **cost per non-junk lead**.
   - Rank each tier separately, and never compare across tiers.
2. Move **20% of the budget** from the bottom third to the top third.
3. Limits on how far it can go:
   - **Brand** is never cut below its spend need.
   - **No market drops below USD 150/mo** before day 90, so we keep learning. UAE and KSA are strategic.
   - **No campaign more than doubles** in one step (smart bidding re-learning).
4. Log the change in the "Budget changelog" tab with the date, from/to, amount and the metric value that drove it.

**Day 60–90:** cost per SQL is the main KPI. Campaigns with 30+ conversions in 30 days move to tCPA; MQL/SQL become the primary conversion goals once ≥ 30 sync events a month exist.

## 6. Weekly review (45 minutes, Mondays; Marketing + GCC sales + India sales)

1. **Tracking health** (5 min): Ads conversion status, GA4 vs HubSpot lead count gap, form errors, synthetic test lead.
2. **Scorecard** (10 min): spend, clicks, CTR, CPC, sessions, form start rate, leads, CPL, cost per engaged session, by campaign × market. Mark each page "too early", or with its quadrant.
3. **Lead quality** (15 min). Sales walks through **every lead from last week**:
   - **Disqualification reason** (required HubSpot property; values from `../hubspot-setup.md` §1c):
     - `job_seeker`
     - `student_training`
     - `vendor_partner`
     - `wrong_market`
     - `too_small` (no budget for D365)
     - `wrong_product` (e.g. Microsoft 365 only, or Tally support)
     - `no_response`
     - `spam`
     - `duplicate`
     - `existing_customer_support`
   - Optional additions to propose to the HubSpot owner: `competitor_research`, `timing_12m_plus`.
   - Lifecycle stage set correctly (Lead / MQL / SQL / Opportunity).
   - Speed-to-lead misses and why.
   - Top 3 search terms or LinkedIn audiences behind the junk, which become new negatives or exclusions.
4. **Search terms and negatives** (5 min): confirm the daily or bi-weekly mining happened; list new negatives added.
5. **Decisions** (10 min):
   - Apply the rules in §3–§5. One owner and a due date per action.
   - Record them in the "Decisions log" tab.
   - Nothing changes outside these rules without writing down the reason.

## 7. Checkpoints

| Day | Review |
|---|---|
| 7 | Tracking QA sign-off. Search-term negatives. No ad disapprovals. |
| 14 | Switch Google from Max Clicks to Max Conversions where `generate_lead` is clean. |
| 30 | **Full review against §1–§4.** Quadrant each LP. Decide on the LinkedIn LGF offer swap. |
| 45 | First reallocation (§5). HubSpot Pro decision. |
| 60 | Cost per SQL becomes primary. AI Max test decision. Arabic KSA LP live? |
| 90 | Month-4 budget split. tCPA/value bidding where eligible. Recalibrate targets (§1, rows 7–8) from actual data. |
