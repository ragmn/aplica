# HubSpot setup for the new website

Portal **148229316**, data region **eu1**. Launch tier: **Marketing Hub Starter**, which includes the tracking code, Meetings, and 5 ad conversion events. Move to Pro only when one of these is true:
- more than about 100 leads a month
- more than about USD 3k a month in ad spend
- you need lead scoring, routing workflows, custom reports, or the WhatsApp inbox

The website does **not** embed HubSpot forms. It posts to the Forms v3 API from `/api/lead` (see `lib/hubspot.ts`). Two rules follow from that:
1. **Every property the site sends must exist on the HubSpot form as a (hidden) field.** Otherwise HubSpot rejects it with `FIELD_NOT_IN_FORM_DEFINITION`.
   - The site then retries without those fields, so the lead still arrives.
   - It logs `[hubspot] form <guid> is missing properties; retrying without: …`. Fix the form whenever that log appears.
2. Configuration lives in environment variables only (`.env.local.example`). The code has no hardcoded fallback GUIDs.

---

## 1. Properties to create

Go to Settings > Properties > Contact properties. Create a group named **Web Attribution** for the attribution properties and a group named **Lead Qualification** for the rest.

### 1a. Attribution (group: Web Attribution). All are single-line text.

| First touch | Last touch | Content |
|---|---|---|
| `ft_utm_source` | `lt_utm_source` | utm_source |
| `ft_utm_medium` | `lt_utm_medium` | utm_medium |
| `ft_utm_campaign` | `lt_utm_campaign` | utm_campaign (= campaign_id) |
| `ft_utm_term` | `lt_utm_term` | keyword / audience |
| `ft_utm_content` | `lt_utm_content` | creative / variant |
| `ft_utm_id` | `lt_utm_id` | utm_id |
| `ft_gclid` | `lt_gclid` | Google click ID (`lt_gclid` falls back to the `_gcl_aw` cookie) |
| `ft_gbraid` | `lt_gbraid` | Google iOS app click ID |
| `ft_wbraid` | `lt_wbraid` | Google iOS web click ID |
| `ft_msclkid` | `lt_msclkid` | Microsoft Ads click ID |
| `ft_li_fat_id` | `lt_li_fat_id` | LinkedIn click ID |
| `ft_fbclid` | `lt_fbclid` | Meta click ID |
| `ft_ttclid` | `lt_ttclid` | TikTok click ID |
| `ft_landing_page` | `lt_landing_page` | landing path + query (max 500) |
| `ft_referrer` | `lt_referrer` | external referrer host + path |
| `ft_timestamp` | `lt_timestamp` | ISO timestamp of the touch |

**Definitions**
- **First touch** is the first visit on this browser. It is kept for up to 400 days.
- **Last touch** is the most recent visit that came with UTMs or a click ID, or from an external site. It is kept for 90 days.

### 1b. Lead context (group: Web Attribution)

| Internal name | Label | Type | Values / notes |
|---|---|---|---|
| `lead_id` | Website lead ID | Single-line text | UUID. Same as GA4 `lead_id` and the backup record. Use it to join. |
| `lead_form_type` | Lead form type | Dropdown | `contact`, `lead_magnet`, `campaign`, `newsletter` (add `linkedin_lgf`, `whatsapp`, `meeting` for other sources) |
| `lead_campaign_id` | Lead campaign ID | Single-line text | = utm_campaign, from `marketing/campaign-registry.csv` |
| `lead_variant_id` | Lead variant ID | Single-line text | LP variant key |
| `lead_magnet_asset` | Lead magnet asset | Single-line text | already exists; keep it. Values: `cost-guide`, `roi-calculator`, `migration-checklist`, … |
| `conversion_page` | Conversion page | Single-line text | path the form was submitted from |
| `ga_client_id` | GA client ID | Single-line text | from the `_ga` cookie; joins GA4/BigQuery to the CRM |
| `pages_viewed_before_lead` | Pages viewed before lead | Number | session page count at submit |
| `free_email_flag` | Free email address | Single checkbox | `true` / `false`. Gmail and other free-mail domains are flagged, not blocked. |

### 1c. Qualification (group: Lead Qualification)

Create these as **Dropdown select** properties. The internal values below must match exactly what the website sends (`lib/leads/client.ts`).

**`target_market`** (Target market). The site sets it from the country field.

| Internal value | Label |
|---|---|
| `UAE` | UAE |
| `KSA` | Saudi Arabia |
| `Qatar` | Qatar |
| `Oman` | Oman |
| `Kuwait` | Kuwait |
| `Bahrain` | Bahrain |
| `India` | India |
| `Other` | Other |

**`product_interest`** (Product interest)

| Internal value | Label |
|---|---|
| `business_central` | Dynamics 365 Business Central |
| `finance_operations` | Dynamics 365 Finance & Operations |
| `crm_customer_engagement` | CRM / Customer Engagement |
| `upgrade_migration` | Upgrade / migration (NAV, GP, AX) |
| `e_invoicing_compliance` | E-invoicing / compliance |
| `support_amc` | Support / AMC |
| `not_sure` | Not sure yet |

**`current_erp`** (Current system)

| Internal value | Label |
|---|---|
| `tally` | Tally |
| `zoho` | Zoho |
| `sap_business_one` | SAP Business One |
| `quickbooks` | QuickBooks |
| `sage` | Sage |
| `dynamics_nav` | Dynamics NAV |
| `dynamics_gp` | Dynamics GP |
| `dynamics_ax` | Dynamics AX |
| `odoo` | Odoo |
| `oracle_netsuite` | Oracle / NetSuite |
| `excel_none` | Excel / no ERP |
| `other` | Other |

**`implementation_timeline`** (Implementation timeline)

| Internal value | Label |
|---|---|
| `0_3_months` | 0–3 months |
| `3_6_months` | 3–6 months |
| `6_12_months` | 6–12 months |
| `12_plus_months` | 12+ months |

**`company_size_band`** (Company size). Not on the website form yet. Fill it by enrichment or by sales, and campaign forms may send it.

| Internal value | Label |
|---|---|
| `1_50` | 1–50 |
| `51_200` | 51–200 |
| `201_500` | 201–500 |
| `501_1000` | 501–1,000 |
| `1000_plus` | 1,000+ |

**`disqualification_reason`** (Disqualification reason). **Sales must fill this when a lead is disqualified.** It feeds the weekly lead-quality review and the ad negatives.

| Internal value | Label |
|---|---|
| `job_seeker` | Job seeker |
| `student_training` | Student / training |
| `vendor_partner` | Vendor / partner pitch |
| `wrong_market` | Outside target markets |
| `too_small` | Too small / no budget |
| `wrong_product` | Wrong product (e.g. Microsoft 365 only) |
| `no_response` | No response after 5 attempts |
| `spam` | Spam |
| `duplicate` | Duplicate |
| `existing_customer_support` | Existing customer, support request |

**Standard properties the site also uses:** `firstname`, `lastname`, `email`, `phone`, `company`, `country` (full country name), `message`.

---

## 2. Forms to create

Go to Marketing > Forms > Create > **Embedded form**. Add every field below. Fields marked *hidden* go under the form's "Hidden fields" option.

**Form settings**
- Turn **off** "Pre-populate fields with known values".
- In Options, add "Always create contact for new email address".
- Set the form's own "Data privacy and consent" to **No consent checkbox**. The site sends `legalConsentOptions` itself.

### Fields on all four forms

- **Visible fields:** `email`, `firstname`.
- **Hidden fields:**
  - `lead_id`, `lead_form_type`, `lead_campaign_id`, `lead_variant_id`
  - `conversion_page`, `ga_client_id`, `pages_viewed_before_lead`, `free_email_flag`
  - all 32 `ft_*` / `lt_*` properties from §1a

### Per-form fields

| Form | Env var | Extra visible fields | Extra hidden fields |
|---|---|---|---|
| **Website – Contact** | `HUBSPOT_CONTACT_FORM_GUID` | `lastname`, `phone`, `company`, `country`, `message` | `target_market`, `product_interest`, `current_erp`, `implementation_timeline` |
| **Website – Lead magnet** | `HUBSPOT_LEAD_MAGNET_FORM_GUID` | `company`, `country` | `target_market`, `lead_magnet_asset` |
| **Website – Newsletter** | `HUBSPOT_NEWSLETTER_FORM_GUID` | none | none |
| **Website – Campaign LP (default)** | `HUBSPOT_CAMPAIGN_FORM_GUID` | `lastname`, `phone`, `company`, `country`, `message`, `jobtitle` | `target_market`, `product_interest`, `current_erp`, `implementation_timeline`, `company_size_band` |

**Notes on the campaign form**
- A Contentful campaign page can point to its own form GUID through `formConfig`. That form needs the same hidden fields as the default campaign form, plus any custom field the page asks for.
- To get each GUID, open the form, then Share > Embed code, and copy `formId`.

**Marketing consent.** Create (or reuse) a subscription type named "Marketing information". Copy its ID into `HUBSPOT_SUBSCRIPTION_TYPE_ID`. When that variable is set, the site records the opt-in checkbox as `legalConsentOptions.consent.communications`, using the exact wording shown on the form. That wording lives in `lib/leads/client.ts` (`CONSENT_TEXT`), and legal review is required.

---

## 3. Lifecycle definitions

These definitions drive both sales and ad bidding.

| Stage | Definition | Who sets it |
|---|---|---|
| **Lead** | Any website, LinkedIn Lead Gen, or event contact with a valid email | Automatic (form submit) |
| **MQL** | All of these: (1) `target_market` is one of UAE, KSA, Qatar, Oman, Kuwait, Bahrain, India; (2) `product_interest` is set and is not `support_amc`; (3) a company is named and not a disposable domain; (4) one of: `implementation_timeline` within 12 months, OR `current_erp` in NAV/GP/AX/Tally/SAP B1/QuickBooks/Sage/Zoho, OR the lead came from a campaign LP | Workflow on Pro; manual triage on Starter (daily) |
| **SQL** | A discovery call has been held and sales confirms need, a decision maker or influencer, and a timeline within 12 months | Sales (owner) |
| **Opportunity** | A deal exists with an amount and an expected close date | Sales |
| **Customer** | Contract signed | Sales |
| **Disqualified** | Lead status "Unqualified", with `disqualification_reason` **required** | Sales |

---

## 4. Owner routing by market

- **GCC desk** (UAE, KSA, Qatar, Oman, Kuwait, Bahrain): owner = GCC sales lead (OWNER-CONFIRM name).
- **India desk:** owner = India sales lead (OWNER-CONFIRM name).
- **Other / blank:** goes to the GCC desk for triage.

**Speed to lead**
- The website already posts every lead to Teams and/or Slack the moment it arrives, using `LEADS_TEAMS_WEBHOOK_URL` / `LEADS_SLACK_WEBHOOK_URL`. Optional per-desk URLs have the suffixes `_GCC` and `_INDIA`.
- **Target:** first contact within **1 business hour**.
- **On Starter:** the desk owner takes leads from the channel and assigns them manually.
- **On Pro:** a workflow sets the contact owner from `target_market`, creates a task due in 1 hour, and escalates after 4 hours.

---

## 5. Meetings (replaces Calendly)

1. Go to Sales > Meetings and create a **Round-robin** link for each desk (or one personal link to start). Use a 30-minute "Discovery call". Ask for company, country, and "What would you like to discuss?".
2. Put the link in `NEXT_PUBLIC_MEETINGS_URL`, e.g. `https://meetings-eu1.hubspot.com/<name>`.
3. The contact and campaign thank-you pages embed it. Bookings fire `book_meeting` in GA4/Ads, and the meeting is logged on the contact.
4. Remove the Calendly links and `NEXT_PUBLIC_CALENDLY_URL` once the Meetings link is live.

---

## 6. Ads connections and ad conversion events (Starter: up to 5, fixed values)

- **Google Ads:** go to Marketing > Ads > Connect account and connect the Google Ads account **directly, not the MCC**. Turn on auto-tracking.
- **LinkedIn Ads:** connect the account. Lead Gen Forms then sync natively; map their hidden fields to the same properties (`lead_campaign_id`, `lead_form_type` = `linkedin_lgf`).
- **Ad conversion events** (Marketing > Ads > Events):

  | Event | Trigger | Value (USD) | Send to |
  |---|---|---|---|
  | MQL | Lifecycle stage becomes MQL | 50 | Google Ads, LinkedIn |
  | SQL | Lifecycle stage becomes SQL | 300 | Google Ads, LinkedIn |
  | Meeting booked | Meeting booked via HubSpot Meetings | 150 | Google Ads, LinkedIn |

  All values are OWNER-CONFIRM. Use the two remaining slots later for Opportunity and Customer.
- In Google Ads, import these as **Secondary** first. Make MQL/SQL **Primary** once volume passes 30 a month (see `measurement-plan.md` §5).

---

## 7. Email authentication (before any nurture or auto-reply)

Go to Settings > Domains & URLs > Email sending domains and connect `aplicatech.com`.

- **SPF:** add HubSpot's include to the existing SPF record. Keep a single SPF record, under 10 lookups.
- **DKIM:** add the two CNAMEs HubSpot provides.
- **DMARC:** start with `v=DMARC1; p=none; rua=mailto:dmarc@aplicatech.com`. Move to `p=quarantine` after 4 clean weeks.
- Gmail and Yahoo bulk-sender rules apply: one-click unsubscribe and a spam rate below 0.3%.

---

## 8. Tracking code and cookies

- The HubSpot tracking code loads through **GTM**, consent-gated (see `measurement-plan.md`). Don't add it to the site code.
- Settings > Privacy & consent > Cookies: turn **off** the HubSpot cookie banner. CookieYes is the consent banner.
- Settings > Tracking & analytics > Tracking code > Advanced: add `aplicatech.com` and `www.aplicatech.com`.
- Exclude office IPs (OWNER-CONFIRM) and the `qa+` test address pattern from reports.

---

## 9. Weekly lead-quality review (30 minutes, every Monday)

**Attendees:** marketing, plus one person from each sales desk.

1. Review last week's leads by `lead_campaign_id` × `target_market`:
   - lead → MQL → SQL rates
   - share of free email
   - disqualification reasons
2. Check that every disqualified lead has a `disqualification_reason`. Chase any that are missing.
3. Turn junk patterns into actions:
   - **Search terms:** add negatives (job seekers, training, exam codes, "free download").
   - **LP copy:** fix the copy where unqualified enquiries come from.
   - **Form fields:** add a qualifier where needed.
4. Check that the Ads conversion events (MQL/SQL) are still syncing, and that the server logs show no `missing properties` warnings.
5. Record decisions in the campaign registry (`marketing/campaign-registry.csv`).
