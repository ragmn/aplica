# Looker Studio "Lead Performance" report: build spec

**Purpose:** within 30 days of launch, show which **pages, campaigns, markets and products** produce qualified leads, and at what cost. The report applies the rules in `day-30-decision-rules.md`.

**Owner:** Marketing, with Dev for BigQuery. **Refresh:** daily (GA4/Ads/GSC) and weekly (HubSpot export).

---

## 1. Data sources

| # | Source | Connector | Key fields | Notes |
|---|---|---|---|---|
| D1 | **GA4** property `G-8NYXDTW8SZ` (existing) | Native GA4 connector | Date, Landing page, Session source/medium, Session campaign, Country, Sessions, Engaged sessions, Event name, Event count, Key events; **custom dimensions** (event-scoped): `page_type`, `market`, `product`, `campaign_id`, `variant_id`, `cta_location`, `form_type` | Register the custom dimensions in GA4 Admin › Custom definitions **before launch**. They don't backfill. Fine for quick charts; for session-level funnels use D2. |
| D2 | **GA4 BigQuery export**, views in §4 | BigQuery connector | `ga4_sessions`, `lp_daily` | Turn the export on at launch (daily; streaming optional). The free sandbox expires tables after 60 days, so enable billing or schedule the views into tables. **This is the source of truth for the page scorecard and funnel.** |
| D3 | **Google Ads** | Native Google Ads connector | Date, Campaign, Ad group, Cost, Impressions, Clicks, Conversions, Search impr. share, Search lost IS (rank) | campaign_id comes from the `[campaign_id]` suffix in the campaign name (§5). |
| D4 | **Microsoft Advertising** | No free native connector. Use a weekly CSV export to a Google Sheet tab `msads_cost`, or a paid connector (Supermetrics, Windsor.ai, Porter) | Date, Campaign, Ad group, Spend, Impressions, Clicks | Same `[campaign_id]` naming. |
| D5 | **LinkedIn Ads** | Weekly CSV export to Sheet tab `linkedin_cost`, or a paid connector | Date, Campaign name, Spend, Impressions, Clicks, Leads (LGF) | campaign_id is the text before the first ` \| ` in the LinkedIn campaign name. |
| D6 | **Search Console** (domain property) | Native: **Site impression** table and **URL impression** table | Query, Landing page, Country, Device, Impressions, Clicks, CTR, Average position | Keep the existing verification token. |
| D7 | **HubSpot** contacts | **Weekly CSV export** (saved view) to Sheet tab `hubspot_leads`. Alternatively the HubSpot connector from Supermetrics or Windsor, or a HubSpot → BigQuery sync if Ops Hub is added later | See §1.1 | Starter has no custom reports, so the export is the join path. Filter: contacts created ≥ launch date with `lead_form_type` known. |
| D8 | **Campaign registry** | Google Sheet copy of `marketing/campaign-registry.csv` | campaign_id, market, product, offer, lp_slug, channel | The lookup for labels and for rows not in Ads naming. |

### 1.1 HubSpot export columns (tab `hubspot_leads`)

| Column | HubSpot property | Use |
|---|---|---|
| record_id | `hs_object_id` | Row count |
| create_date | `createdate` | Cohorts |
| lead_campaign_id | `lead_campaign_id` | Join to campaign_id |
| lead_variant_id | `lead_variant_id` | A/B |
| conversion_page | `conversion_page` | Join to landing/LP path |
| lead_form_type | `lead_form_type` | contact / lead_magnet / campaign / newsletter / linkedin_lgf |
| target_market, product_interest, current_erp, company_size_band, implementation_timeline | same names | Segments |
| lifecycle_stage | `lifecyclestage` | Funnel |
| mql_date | `hs_lifecyclestage_marketingqualifiedlead_date` | MQL within 14 days |
| sql_date | `hs_lifecyclestage_salesqualifiedlead_date` | Cost per SQL |
| opp_date | `hs_lifecyclestage_opportunity_date` | Pipeline |
| disqualification_reason | `disqualification_reason` (custom, required on disqualify) | Junk rate |
| first_touch_time | `hs_sa_first_engagement_date` (first sales engagement) [VERIFY the property name in the portal; otherwise use `notes_last_contacted` at the first export after creation] | Speed to lead |
| ft_utm_source / ft_utm_medium / ft_utm_campaign | `ft_*` | First-touch channel |
| lt_utm_source / lt_utm_medium / lt_utm_campaign / lt_utm_term | `lt_*` | Last-touch channel |
| hubspot_owner | `hubspot_owner_id` | Desk |

**Join keys across sources:**
- `campaign_id`, which equals `utm_campaign`, `lead_campaign_id` and the Ads `[suffix]`.
- **landing path**: GA4 landing page path = HubSpot `conversion_page` path, query strings removed.
- **date** (day or ISO week).

## 2. Report pages and charts

**Global filter bar on every page:** Date range (default: last 30 days); `market`; `product`; channel (Paid Search / Paid Social / Organic / Other, from the "Aplica channels" custom channel group); `campaign_id`.

### Page 1: Overview
- **Scorecards:** Spend (D3 + D4 + D5), Sessions (paid), Leads (`generate_lead`), CPL, MQLs, SQLs, Cost per SQL, Meetings booked, Junk rate, % contacted within 1 h.
  - Each shows a comparison to the previous period.
  - Scorecards are **grey** when their sample is below the §2 minimum of the decision rules.
- **Time series:** daily leads (bars) vs spend (line).
- **Data health table:** for the last 7 days, GA4 `generate_lead` vs HubSpot leads created vs Google Ads conversions. Flag when the gap is above 10%.

### Page 2: Page scorecard (the core decision page)
**Table**, one row per landing path (D2 `lp_daily`, blended with D3 cost by campaign_id and D7 MQL/SQL by conversion_page). Columns:
- landing_path
- page_type
- market
- sessions
- engaged_rate
- `form_start` rate
- leads
- **CVR**
- **CVR 95% low / high** (Wilson)
- cost
- CPL
- cost per engaged session
- MQL
- SQL
- cost per SQL
- **Sample flag**
- **Quadrant** (SCALE / PUSH / FIX / CUT / Too early / Wait)

Conditional formatting colours the quadrant: SCALE green, PUSH blue, FIX amber, CUT red, Too early grey.

**Scatter chart:** x = sessions, y = CVR, bubble size = leads, colour = quadrant. Reference lines at x = 300 and y = 4%.

### Page 3: Campaign × market × product
- **Pivot table:**
  - Rows: campaign_id (with the D8 offer label).
  - Columns: channel (google / bing / linkedin / meta / email / …).
  - Metrics: spend, clicks, CTR, CPC, leads, CPL, MQL, SQL, cost per SQL.
- **Bar charts:** leads and SQLs by `market`, and by `product`.
- **Google Ads table:** ad group × impressions × CTR × search lost IS (rank) × conversions. Highlight CTR below 5% when impressions are 1,000 or more.

### Page 4: Funnel
- **Funnel chart** (D2 session-level): LP sessions → sessions with `cta_click` → sessions with `form_start` → sessions with `generate_lead`. Then from D7 by lead cohort: MQL → SQL → Opportunity.
- Breakdown table by `page_type` and by `form_type`: step-to-step conversion, and `form_error` count per form_type.
- `cta_location` table: `cta_click` count by location (header / hero / section / footer / sticky / inline) and the share leading to `form_start` in the same session.

### Page 5: Lead quality and speed (D7)
- Stacked bar: leads by week × `disqualification_reason`.
- Scorecards:
  - Junk rate (with the sample flag).
  - MQL within 14 days (cohort).
  - % contacted within 1 h, and median minutes to first touch, by `hubspot_owner` / `target_market`.
- Table: `current_erp` × `implementation_timeline` × leads × SQL rate. Shows which qualifiers predict SQLs.

### Page 6: Search Console by country (D6)
- Table: country (filtered to AE, SA, QA, OM, KW, BH, IN) × impressions × clicks × CTR × avg position.
- Table: top queries per country (control: country selector), with the landing page.
- Time series: impressions by country, to compare against the pre-launch baseline export. **Store the baseline export from the old site in the Sheet tab `gsc_baseline`.**

### Page 7: A/B tests
- Table: `campaign_id` × `variant_id` × sessions × leads × CVR × Wilson low/high, with a **"Different?"** flag: TRUE only if the intervals don't overlap.
- Text box with the rule: "Minimum 4 weeks or 20 conversions per arm; Google Ads Experiments is the primary A/B engine."
- Linked table of Google Ads Experiment results (manual entry tab `experiments`).

### Page 8: Content assist (optional, month 2)
- From D2: sessions **before** a lead in the same user's history (insights / case studies / solutions pages viewed in the 30 days before `generate_lead`).
- Alternatively, a link to the GA4 Path exploration.

## 3. GA4 settings this report depends on

- **Event-scoped custom dimensions:** `page_type`, `market`, `product`, `campaign_id`, `variant_id`, `cta_location`, `form_type` (plus `lead_magnet`, optional).
- **Key events:** `generate_lead`, `book_meeting` (primary); `click_whatsapp`, `click_call`, `lead_magnet_download` (secondary).
- **Custom channel group** "Aplica channels" (`../utm-conventions.md` §6).
- **Internal traffic filter:** Dubai and Bengaluru office IPs. **Unwanted referrals:** calendly.com, hubspot domains.
- **Data retention:** 14 months. **BigQuery export:** on.

## 4. BigQuery views (D2)

Replace `PROJECT` and `analytics_PROPERTYID`. Create the dataset `aplica_reporting` in the same region as the export.

```sql
-- View 1: one row per GA4 session
CREATE OR REPLACE VIEW `PROJECT.aplica_reporting.ga4_sessions` AS
WITH ev AS (
  SELECT
    PARSE_DATE('%Y%m%d', event_date) AS date,
    user_pseudo_id,
    (SELECT value.int_value FROM UNNEST(event_params) WHERE key = 'ga_session_id') AS session_id,
    event_name,
    event_timestamp,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'page_location') AS page_location,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'page_type')     AS page_type,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'market')        AS market,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'product')       AS product,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'campaign_id')   AS campaign_id_param,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'variant_id')    AS variant_id,
    (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'form_type')     AS form_type,
    (SELECT COALESCE(value.string_value, CAST(value.int_value AS STRING))
       FROM UNNEST(event_params) WHERE key = 'session_engaged')                       AS session_engaged,
    collected_traffic_source.manual_source        AS utm_source,
    collected_traffic_source.manual_medium        AS utm_medium,
    collected_traffic_source.manual_campaign_name AS utm_campaign,
    collected_traffic_source.manual_term          AS utm_term,
    collected_traffic_source.gclid                AS gclid,
    geo.country                                   AS country
  FROM `PROJECT.analytics_PROPERTYID.events_*`
  WHERE _TABLE_SUFFIX BETWEEN FORMAT_DATE('%Y%m%d', DATE_SUB(CURRENT_DATE(), INTERVAL 400 DAY))
                          AND FORMAT_DATE('%Y%m%d', CURRENT_DATE())
)
SELECT
  MIN(date) AS date,
  CONCAT(user_pseudo_id, '.', CAST(session_id AS STRING)) AS session_key,
  ARRAY_AGG(REGEXP_EXTRACT(page_location, r'^https?://[^/]+(/[^?#]*)') IGNORE NULLS ORDER BY event_timestamp LIMIT 1)[SAFE_OFFSET(0)] AS landing_path,
  ARRAY_AGG(page_type  IGNORE NULLS ORDER BY event_timestamp LIMIT 1)[SAFE_OFFSET(0)] AS landing_page_type,
  ARRAY_AGG(market     IGNORE NULLS ORDER BY event_timestamp LIMIT 1)[SAFE_OFFSET(0)] AS market,
  ARRAY_AGG(product    IGNORE NULLS ORDER BY event_timestamp LIMIT 1)[SAFE_OFFSET(0)] AS product,
  ARRAY_AGG(variant_id IGNORE NULLS ORDER BY event_timestamp LIMIT 1)[SAFE_OFFSET(0)] AS variant_id,
  ARRAY_AGG(COALESCE(utm_campaign, campaign_id_param) IGNORE NULLS ORDER BY event_timestamp LIMIT 1)[SAFE_OFFSET(0)] AS campaign_id,
  ARRAY_AGG(utm_source IGNORE NULLS ORDER BY event_timestamp LIMIT 1)[SAFE_OFFSET(0)] AS source,
  ARRAY_AGG(utm_medium IGNORE NULLS ORDER BY event_timestamp LIMIT 1)[SAFE_OFFSET(0)] AS medium,
  ARRAY_AGG(utm_term   IGNORE NULLS ORDER BY event_timestamp LIMIT 1)[SAFE_OFFSET(0)] AS term,
  ARRAY_AGG(country    IGNORE NULLS ORDER BY event_timestamp LIMIT 1)[SAFE_OFFSET(0)] AS country,
  LOGICAL_OR(gclid IS NOT NULL)                              AS has_gclid,
  MAX(IF(session_engaged = '1', 1, 0))                       AS engaged,
  COUNTIF(event_name = 'page_view')                          AS page_views,
  COUNTIF(event_name = 'cta_click')                          AS cta_clicks,
  COUNTIF(event_name = 'form_start')                         AS form_starts,
  COUNTIF(event_name = 'form_error')                         AS form_errors,
  COUNTIF(event_name = 'generate_lead')                      AS leads,
  COUNTIF(event_name = 'book_meeting')                       AS meetings,
  COUNTIF(event_name = 'click_whatsapp')                     AS whatsapp_clicks,
  COUNTIF(event_name = 'click_call')                         AS call_clicks,
  COUNTIF(event_name = 'lead_magnet_download')               AS downloads,
  ARRAY_AGG(IF(event_name = 'generate_lead', form_type, NULL) IGNORE NULLS LIMIT 1)[SAFE_OFFSET(0)] AS lead_form_type
FROM ev
WHERE session_id IS NOT NULL
GROUP BY user_pseudo_id, session_id;

-- View 2: daily landing-page × campaign rollup (page scorecard source)
CREATE OR REPLACE VIEW `PROJECT.aplica_reporting.lp_daily` AS
SELECT
  date, landing_path, landing_page_type, campaign_id, source, medium, market, product, variant_id, country,
  COUNT(*)                         AS sessions,
  SUM(engaged)                     AS engaged_sessions,
  COUNTIF(cta_clicks  > 0)         AS cta_sessions,
  COUNTIF(form_starts > 0)         AS form_start_sessions,
  COUNTIF(leads       > 0)         AS lead_sessions,
  SUM(leads)                       AS leads,
  SUM(meetings)                    AS meetings,
  SUM(whatsapp_clicks)             AS whatsapp_clicks,
  SUM(form_errors)                 AS form_errors
FROM `PROJECT.aplica_reporting.ga4_sessions`
GROUP BY date, landing_path, landing_page_type, campaign_id, source, medium, market, product, variant_id, country;
```

**Notes:**
- `generate_lead` fires on `/thank-you/[type]`. Because this is session-scoped, the lead is credited to the session's **landing** path, which is the LP. That's what the scorecard needs.
- If the export volume grows, materialise `ga4_sessions` daily with a scheduled query instead of a view.
- **Paid cost blend:** Looker blends `lp_daily` (left) with D3/D4/D5 cost on `date` + `campaign_id`. Cost is only at campaign_id level, not per page. When one campaign sends traffic to several pages (e.g. `ae_bc_partner` F&O ad groups), allocate cost by session share, using field `allocated_cost` (§5), or read cost at campaign level on Page 3.

## 5. Calculated fields (Looker Studio syntax)

**Campaign ID from ad platform names** (D3/D4):
```
campaign_id_ads =
CASE
  WHEN Ad group = "AX to Finance & Operations" THEN "gcc_ax_fo_upgrade"
  ELSE REGEXP_EXTRACT(Campaign, "\\[([a-z0-9_]+)\\]")
END
```

**Campaign ID from LinkedIn names** (D5):
```
campaign_id_li = TRIM(REGEXP_EXTRACT(Campaign name, "^([a-z0-9_]+)"))
```

**Paid channel label** (D2):
```
channel =
CASE
  WHEN medium = "cpc" AND source = "google" THEN "Google Ads"
  WHEN medium = "cpc" AND source = "bing" THEN "Microsoft Ads"
  WHEN medium = "paid_social" THEN CONCAT("Paid social – ", source)
  WHEN medium = "messaging" THEN "WhatsApp"
  WHEN source = "email" THEN "Email"
  WHEN medium = "referral" THEN "Referral / partner"
  WHEN medium = "organic" OR source IS NULL THEN "Organic / direct"
  ELSE "Other"
END
```

**Core rates** (aggregated; D2 blended with cost):
```
cvr                  = SUM(leads) / SUM(sessions)
form_start_rate      = SUM(form_start_sessions) / SUM(sessions)
form_completion      = SUM(lead_sessions) / NULLIF(SUM(form_start_sessions), 0)
engaged_rate         = SUM(engaged_sessions) / SUM(sessions)
cpl                  = SUM(cost) / NULLIF(SUM(leads), 0)
cost_per_engaged     = SUM(cost) / NULLIF(SUM(engaged_sessions), 0)
cost_per_sql         = SUM(cost) / NULLIF(SUM(sqls), 0)
ctr (D3)             = SUM(Clicks) / SUM(Impressions)
```
If `NULLIF` isn't available in your Looker version, use `CASE WHEN SUM(x) = 0 THEN NULL ELSE SUM(cost)/SUM(x) END`.

**Wilson 95% interval for CVR** (z = 1.96, so z² = 3.8416, z²/2 = 1.9208, z²/4 = 0.9604):
```
cvr_low =
( SUM(leads)/SUM(sessions) + 1.9208/SUM(sessions)
  - 1.96 * SQRT( (SUM(leads)/SUM(sessions)) * (1 - SUM(leads)/SUM(sessions)) / SUM(sessions)
                 + 0.9604 / POWER(SUM(sessions), 2) ) )
/ (1 + 3.8416/SUM(sessions))

cvr_high =
( SUM(leads)/SUM(sessions) + 1.9208/SUM(sessions)
  + 1.96 * SQRT( (SUM(leads)/SUM(sessions)) * (1 - SUM(leads)/SUM(sessions)) / SUM(sessions)
                 + 0.9604 / POWER(SUM(sessions), 2) ) )
/ (1 + 3.8416/SUM(sessions))
```
Use the same pattern for CTR (clicks/impressions) and junk rate (junk/leads).

**Sample flag and quadrant** (thresholds from `day-30-decision-rules.md` §3):
```
sample_flag = CASE WHEN SUM(sessions) < 200 AND SUM(leads) < 10 THEN "Too early" ELSE "OK" END

quadrant =
CASE
  WHEN SUM(sessions) < 200 AND SUM(leads) < 10 THEN "Too early"
  WHEN SUM(sessions) >= 300 AND (cvr_low >= 0.03 OR (cvr >= 0.04 AND SUM(leads) >= 10)) THEN "SCALE"
  WHEN SUM(sessions) >= 300 AND cvr_high < 0.04 THEN "FIX"
  WHEN SUM(sessions) <  300 AND (cvr_low >= 0.03 OR (cvr >= 0.04 AND SUM(leads) >= 10)) THEN "PUSH"
  WHEN SUM(sessions) <  300 AND cvr_high < 0.04 THEN "CUT"
  ELSE "Wait"
END
```

**Cost allocated to a page** (blend: `lp_daily` with a campaign-level sessions total):
```
allocated_cost = SUM(cost) * SUM(sessions) / SUM(campaign_sessions)
```
`campaign_sessions` comes from a second `lp_daily` table in the blend, aggregated by date + campaign_id only.

**HubSpot fields** (D7, row-level, then aggregated):
```
is_junk = CASE WHEN disqualification_reason IN ("spam","student_training","job_seeker","vendor_partner","wrong_market","duplicate") THEN 1 ELSE 0 END
junk_rate = SUM(is_junk) / COUNT(record_id)

is_mql_14d = CASE WHEN mql_date IS NOT NULL AND DATE_DIFF(mql_date, create_date) <= 14 THEN 1 ELSE 0 END
mql_14d_share = SUM(is_mql_14d) / COUNT(record_id)

is_sql = CASE WHEN sql_date IS NOT NULL THEN 1 ELSE 0 END

minutes_to_first_touch = DATETIME_DIFF(first_touch_time, create_date, MINUTE)
contacted_1h = CASE WHEN minutes_to_first_touch IS NOT NULL AND minutes_to_first_touch <= 60 THEN 1 ELSE 0 END
contacted_1h_share = SUM(contacted_1h) / COUNT(record_id)

landing_path_hs = REGEXP_EXTRACT(conversion_page, "^https?://[^/]+(/[^?#]*)")
```
The 1-hour SLA counts **business hours** (decision rules §1 row 6). The simple formula above counts clock time. For the weekly review, Sales notes leads that arrived out of hours as exceptions, or adds a `created_in_business_hours` column in the Sheet.

**A/B "different?" flag** (table grouped by campaign_id × variant_id; compare against the control row via a blend of two copies filtered `variant_id = "A"` and `variant_id != "A"`):
```
different = CASE WHEN cvr_low_B > cvr_high_A OR cvr_high_B < cvr_low_A THEN "Yes" ELSE "Not yet" END
```

## 6. Build checklist

- [ ] GA4 custom dimensions, key events, channel group and internal-traffic filter done (§3) **before launch**
- [ ] BigQuery export on; views created after 48 h of data; dry-run cost checked
- [ ] Google Ads, GSC and GA4 connectors added; Sheet tabs `hubspot_leads`, `msads_cost`, `linkedin_cost`, `registry`, `gsc_baseline`, `experiments` created with headers
- [ ] HubSpot saved contact view + weekly export routine (Monday 08:00 GST) owned by a named person (OWNER-CONFIRM)
- [ ] Report shared with Sales (view) and Marketing (edit); scheduled PDF email every Monday 08:30 GST
- [ ] **Validation:**
  - Test lead with `?utm_source=test&utm_medium=cpc&utm_campaign=ae_einvoicing_2027` shows up in D2 (next day), in D7 (after export) and in the Page 1 data-health table.
  - Remove test rows using filter `source != "test"`.
