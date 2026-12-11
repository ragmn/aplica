# Measurement plan and GTM build sheet

This is the contract between the website code and Google Tag Manager. The code pushes the events below to `window.dataLayer`. Every vendor tag (GA4, Google Ads, LinkedIn, Microsoft UET, Clarity, HubSpot) lives in GTM and is consent-gated. **No vendor tag goes in the code.**

- GA4 property: **existing `G-8NYXDTW8SZ`**. Do not create a new one; history matters. Remove the old Universal Analytics tag.
- HubSpot portal: **148229316** (region eu1). Tracking script: `https://js-eu1.hs-scripts.com/148229316.js`.
- Code that pushes events: `lib/analytics.ts` (`track()`), `components/analytics/*`, `lib/leads/client.ts`.
- Event names are fixed. Use `lead_magnet_download`, **not** `file_download` (GA4 reserves that name). Use `click_call`, **not** `click_phone`.

---

## 1. How the page loads tags

1. An inline script in `<head>` (`components/analytics/TagManager.tsx`) creates `dataLayer` and sets the **Consent Mode v2 defaults**:
   - **Opt-in regions** (EEA, UK, CH, **SA, OM, QA**): `ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage` = **denied** until the visitor accepts.
   - **Everywhere else** (including IN, AE, KW, BH): **granted**, with a notice and an opt-out. *LEGAL REVIEW REQUIRED. Revisit India before 13 May 2027 (DPDP Rules).*
   - `url_passthrough` = true and `ads_data_redaction` = true.
2. **CookieYes** loads next, if `NEXT_PUBLIC_COOKIEYES_ID` is set. It sends the consent **update** when the visitor chooses.
   - In CookieYes, turn on Google Consent Mode v2 and set its region rules to match step 1. **Turn off CookieYes's own "default consent" script** so there aren't two sets of defaults.
   - Confirm CookieYes is on Google's certified CMP list.
3. **GTM** loads `afterInteractive` when `NEXT_PUBLIC_GTM_ID` is set.

The site is a Next.js App Router single-page app. Page navigations are History API changes, not full page loads. GA4 must count them (see §3).

---

## 2. dataLayer events (what the code sends)

Every event also carries `page_type` and `page_path`.

`page_type` values: `home`, `solution`, `industry`, `country`, `case_study`, `insight`, `lp`, `contact`, `thank_you`, `about`, `hire`, `legal`, `other`.

| Event | When | Parameters | GA4 key event |
|---|---|---|---|
| `cta_click` | Click on any element with `data-cta` | `cta_id`, `cta_text` (80 chars max), `cta_location` (`data-cta-location`, or header/footer/nav/section id), `cta_destination` | no |
| `form_start` | First focus in a form | `form_type`, `form_id`, `form_location` | no |
| `form_submit` | Submit attempt (before the API call) | `form_type`, `form_id`, `campaign_id`, `variant_id` | no |
| `form_error` | The API rejected the submission or was unreachable | `form_type`, `form_id`, `error_type` (`validation`, `rate_limited`, `http_<status>`, `network`) | no |
| `generate_lead` | Thank-you page, **once per lead ID**, and only when the visitor arrived from a real submission | `form_type` (contact, lead_magnet, campaign), `lead_id`, `campaign_id`, `variant_id`, `lead_magnet`, `product_interest`, `market`, `value`, `currency` = USD | **yes** |
| `newsletter_signup` | Thank-you page for the newsletter, once per sign-up | `lead_id`, `form_type` | no (count only) |
| `book_meeting` | HubSpot Meetings embed booking (`meetingBookSucceeded`), or Calendly `event_scheduled` during the transition | `meeting_tool` (hubspot / calendly) | **yes** |
| `click_call` | Click on a `tel:` link | `phone_region` (ae, sa, in, …), `cta_location` | yes (secondary) |
| `click_whatsapp` | Click on a `wa.me` / `api.whatsapp.com` link | `phone_region`, `cta_location` | yes (secondary) |
| `click_email` | Click on a `mailto:` link | `email_alias`, `cta_location` | no |
| `lead_magnet_download` | Download starts on the thank-you page (auto or click) | `asset_id`, `file_name`, `lead_id`, `trigger` (auto / click) | no |
| `scroll_depth` | 25 / 50 / 75 / 90 % of a page, once each per page | `percent_scrolled` | no |
| `web_vitals` | Core Web Vitals from Next.js `useReportWebVitals` | `metric_name`, `metric_id`, `metric_value` (CLS × 1000), `metric_rating`, `metric_navigation_type` | no |

### Enhanced Conversions user data

Immediately **before** `generate_lead`, the thank-you page pushes:

```js
{ user_data: { email, phone_number /* E.164 */, address: { first_name, last_name, country } } }
```

The values are unhashed. GTM's User-Provided Data variable hashes them (SHA-256) before anything leaves the browser. Right after `generate_lead`, `user_data` is reset to `undefined`.

This needs `ad_user_data` consent. GTM's built-in consent checks handle that.

### Lead values (notional, USD)

These values are set in `lib/analytics.ts` (`LEAD_VALUES_USD`). They are placeholders until HubSpot MQL/SQL offline conversions take over bidding. **OWNER-CONFIRM.**

| Form | Product interest | Value (USD) |
|---|---|---|
| contact | Finance & Operations | 300 |
| contact | upgrade/migration | 200 |
| contact | CRM | 150 |
| contact | Business Central | 100 |
| contact | e-invoicing | 100 |
| contact | support/AMC | 50 |
| contact | not sure / blank | 80 |
| campaign | (any) | 80 |
| lead_magnet | (any) | 20 |

---

## 3. GTM container build sheet

### Variables

**Data Layer Variables (version 2)**
- `page_type`, `page_path`
- `cta_id`, `cta_text`, `cta_location`, `cta_destination`
- `form_type`, `form_id`, `form_location`, `error_type`
- `lead_id`, `campaign_id`, `variant_id`, `lead_magnet`, `product_interest`, `market`, `value`, `currency`
- `asset_id`, `file_name`, `trigger`
- `meeting_tool`, `phone_region`, `email_alias`, `percent_scrolled`
- `metric_name`, `metric_id`, `metric_value`, `metric_rating`

**Other variables**
- **User-Provided Data** (`DLV - user_data`): type "User-Provided Data", source "Code". Map email = `user_data.email`, phone = `user_data.phone_number`, first name = `user_data.address.first_name`, last name = `user_data.address.last_name`, country = `user_data.address.country`.
- Constants:
  - `GA4 ID` = `G-8NYXDTW8SZ`
  - `Ads ID` = `AW-XXXXXXXXX` (OWNER-CONFIRM)
  - `LinkedIn Partner ID`
  - `UET Tag ID`
  - `Clarity Project ID`

### Triggers

- One **Custom Event** trigger per event name in §2: `CE - generate_lead`, `CE - book_meeting`, `CE - cta_click`, and so on.
- `All Pages` (gtm.js) for the base tags.
- **Do not** add GTM's built-in Scroll Depth or Link Click triggers for the events above; the code already sends them. In the GA4 data stream, turn off enhanced-measurement **scrolls** and **file downloads**.

### Tags

Consent settings: use "Built-in consent checks", plus the "Additional consent" listed below.

| Tag | Type | Trigger | Consent |
|---|---|---|---|
| Google tag (GA4) | Google tag, ID `G-8NYXDTW8SZ`. Send config parameter `page_type`. | Initialization – All Pages | analytics_storage (built-in) |
| GA4 event: one tag per event in §2, or one tag with event name `{{Event}}` | GA4 Event; parameters as listed in §2 | the CE triggers | analytics_storage |
| Conversion Linker | Conversion Linker | All Pages | ad_storage |
| Google Ads – Lead (form) | Google Ads Conversion with **Include user-provided data** = `DLV - user_data`, value `{{value}}`, currency `{{currency}}`, transaction ID `{{lead_id}}` (deduplicates) | CE - generate_lead | ad_storage, ad_user_data |
| Google Ads – Meeting booked | Google Ads Conversion | CE - book_meeting | ad_storage |
| Google Ads – WhatsApp click / Website call click | Google Ads Conversion (secondary) | CE - click_whatsapp / CE - click_call | ad_storage |
| Google Ads remarketing | Google Ads Remarketing | All Pages | ad_storage, ad_personalization |
| LinkedIn Insight | LinkedIn Insight Tag (template) | All Pages | ad_storage |
| LinkedIn conversions | LinkedIn event-specific conversion (one per event) | CE - generate_lead, CE - book_meeting | ad_storage |
| Microsoft UET | Microsoft Advertising UET (template). Turn on **Enhanced Conversions** and consent mode (`uetq.push('consent','default',…)` is mapped by the template). | All Pages | ad_storage |
| Microsoft UET – lead | UET custom event `generate_lead`, revenue `{{value}}` | CE - generate_lead | ad_storage |
| Microsoft Clarity | Clarity (community template). Mask all form inputs (default). | All Pages | analytics_storage |
| Clarity tags | Custom HTML: `clarity('set','page_type',{{page_type}})`; on generate_lead also `clarity('set','lead','1')` | All Pages / CE - generate_lead | analytics_storage |
| HubSpot tracking | Custom HTML: `<script id="hs-script-loader" async defer src="//js-eu1.hs-scripts.com/148229316.js"></script>` | All Pages | analytics_storage (Additional consent) |
| Meta Pixel (optional, month 2+) | Meta Pixel template | All Pages + generate_lead | ad_storage, ad_personalization |

**Notes**
- The HubSpot tracking code sets `hubspotutk`. The lead API sends it as `context.hutk`, so the form submission is merged with the visitor's page-view history. Without consent the cookie is missing and the lead still arrives, just without history.
- HubSpot's own cookie banner must stay **off**; CookieYes is the only consent banner.
- Microsoft click IDs (`msclkid`) and LinkedIn `li_fat_id` are captured by the site's own attribution cookies and sent to HubSpot as `ft_*` / `lt_*` properties.

---

## 4. GA4 admin checklist

- [ ] Data retention: **14 months**.
- [ ] Data stream > Enhanced measurement:
  - keep page views **with "Page changes based on browser history events" on** (App Router navigation)
  - outbound clicks on
  - site search on
  - **scrolls off**
  - **file downloads off**
  - form interactions **off** (the code sends better events)
- [ ] **Key events:** `generate_lead`, `book_meeting`. Secondary: `click_whatsapp`, `click_call`.
- [ ] **Custom dimensions (event-scoped):**
  - `page_type`, `market`, `product_interest`
  - `campaign_id`, `variant_id`
  - `cta_location`, `cta_id`
  - `form_type`, `lead_magnet`, `meeting_tool`
  - `metric_rating`
- [ ] Custom metric: `metric_value` (for web vitals).
- [ ] **Internal traffic:** define the Dubai and Bengaluru office IPs (OWNER-CONFIRM) and set the data filter to **Active**.
- [ ] **Unwanted referrals:**
  - `calendly.com`, `hubspot.com`, `meetings.hubspot.com`, `meetings-eu1.hubspot.com`
  - `challenges.cloudflare.com`
  - `login.microsoftonline.com`, `accounts.google.com`
- [ ] **BigQuery export:** daily, turned on from day 1. It cannot be backfilled.
- [ ] Link **Google Ads** (import nothing from GA4 for the primary lead action; Ads uses its own GTM tag). Link **Search Console** (keep the existing verification token).
- [ ] Google Signals: on, subject to consent.
- [ ] Before cutover: export 16 months of the old site's top pages and queries by country as a baseline.

---

## 5. Google Ads conversion actions

**Account settings**
- Auto-tagging **on**.
- Enhanced Conversions for Leads **on** (Goals > Settings), using the Google tag in GTM.
- Click-through window: 90 days.

**Conversion actions**

| Action | Source | Primary/Secondary | Count | Value |
|---|---|---|---|---|
| Lead – website form | GTM tag on `generate_lead` (EC user data, transaction ID = lead_id) | **Primary** | One | dynamic (§2 table) |
| Lead – meeting booked | GTM tag on `book_meeting` | **Primary** | One | 150 (OWNER-CONFIRM) |
| HubSpot – MQL | HubSpot ad conversion event (lifecycle = MQL) | Secondary until ≥30/month, then Primary | One | 50 (fixed) |
| HubSpot – SQL | HubSpot ad conversion event (lifecycle = SQL) | Secondary until ≥30/month, then Primary | One | 300 (fixed) |
| WhatsApp click | GTM tag on `click_whatsapp` | Secondary | One | 0 |
| Website call click | GTM tag on `click_call` | Secondary | One | 0 |
| Calls from ads | Call assets | Secondary | One | 0 |

**Bidding path**
1. Maximise Clicks with a CPC cap.
2. Maximise Conversions on the primary actions.
3. tCPA once there are 30+ conversions in 30 days.
4. Value-based bidding on MQL/SQL once HubSpot sync volume allows.

---

## 6. QA checklist (before launch, and after every GTM publish)

**Consent**
- [ ] In GTM Preview, the first `consent default` shows **denied** for a KSA visitor and **granted** for a UAE/India visitor. Use a VPN, or set a temporary region override in CookieYes.
- [ ] Accepting or rejecting in CookieYes produces a `consent update`.
- [ ] Ads and LinkedIn tags stay blocked until `ad_storage` is granted.

**Events**
- [ ] `cta_click` fires on the hero, header, footer and final-CTA buttons with a sensible `cta_location`.
- [ ] `click_call`, `click_whatsapp` and `click_email` fire from the header, footer and contact page.
- [ ] **Contact form:**
  - `form_start` fires on first focus.
  - `form_submit` fires on submit.
  - The page redirects to `/thank-you/contact?lid=…`.
  - `user_data` is pushed, then `generate_lead` fires **once**.
  - Reloading the thank-you page does **not** fire it again.
- [ ] **Lead magnet:**
  - The page redirects to `/thank-you/download?lid=…&dl=…`.
  - The file downloads automatically and `lead_magnet_download` fires.
  - The link still works within 7 days and returns 410 afterwards.
  - `/downloads/<file>` returns 404 (the files are no longer public).
- [ ] **Newsletter:** the page goes to `/thank-you/newsletter` and `newsletter_signup` fires (not `generate_lead`).
- [ ] Book through the embedded HubSpot Meetings on the thank-you page; `book_meeting` fires.
- [ ] GA4 DebugView shows every event with `page_type`.
- [ ] The Google Ads conversion tag shows "user-provided data: yes" in Tag Assistant.

**HubSpot and alerts**
- [ ] The test contact in HubSpot has these properties filled:
  - `ft_*`, `lt_*`
  - `lead_id`, `lead_form_type`, `conversion_page`
  - `target_market`, `ga_client_id`
- [ ] The contact timeline shows page views, which proves `hutk` worked.
- [ ] A Teams/Slack alert arrives within a minute and goes to the correct desk.
- [ ] Server logs show no `[hubspot] … missing properties` warning. If one appears, add the listed hidden fields to the HubSpot form.

**Status checks**
- [ ] Google Ads conversion actions show **Recording** within 24–48 h.
- [ ] Daily synthetic test (recommended): submit the contact form with `email=qa+<date>@aplicatech.com` from an uptime monitor, alert if no HubSpot contact appears, and exclude `qa+` addresses in HubSpot reports.
