# UTM and campaign ID conventions

These rules apply to every link that brings people to aplicatech.com: ads, emails, social posts, partner profiles, QR codes and WhatsApp messages. The site's attribution cookies (`apl_ft` first touch, `apl_lt` last touch) store the UTMs and click IDs, then send them to HubSpot as `ft_*` / `lt_*` properties. **A link without UTMs shows up as Direct or Referral, and that spend can't be attributed.**

## 1. Format rules

1. **Lowercase only.** GA4 and HubSpot treat `Google` and `google` as different values.
2. **Underscores** between words in values (`paid_social`, `ae_einvoicing_2027`). No spaces, hyphens or `+`.
   - Exception: an LP **slug** in a URL path uses hyphens (`/lp/uae-e-invoicing-dynamics-365`). Slugs are not UTM values.
3. **ASCII only:** a–z, 0–9 and `_`. No accents or Arabic in UTM values, even on Arabic ads.
4. **`utm_campaign` = `campaign_id`, always.**
   - The `campaign_id` is the shared key across the Contentful `campaignPage.campaignId`, the HubSpot Campaign, the Google/Microsoft/LinkedIn campaign name suffix `[campaign_id]`, and `lead_campaign_id` on the HubSpot contact.
   - New IDs are registered in `campaign-registry.csv` **before** any link goes out.
5. **ID pattern:** `<market>_<theme>[_<yyyy or yyyymm>]`
   - Market prefixes:

     | Prefix | Market |
     |---|---|
     | `ae` | UAE |
     | `sa` | KSA |
     | `qa`, `om`, `kw`, `bh` | Qatar, Oman, Kuwait, Bahrain |
     | `gcc` | more than one GCC country |
     | `in` | India |
     | `gccin` | GCC and India |
     | `all` | all markets |

   - Examples: `ae_einvoicing_2027`, `in_tally_bc`, `gccin_navgp_migration`, `all_webinar_202701`.
   - Keep IDs at 40 characters or less.
6. **Never reuse an ID** for a different offer. When an offer changes materially, create a new ID and set the old one to `ended` in the registry.
7. **Don't put UTMs on internal links** within aplicatech.com. That overwrites the visitor's real source.
8. **Leave auto-tagging on.** Google auto-tagging (`gclid`), Microsoft auto-tagging (`msclkid`), LinkedIn (`li_fat_id`) and Meta (`fbclid`) all stay on, and UTMs are added on top. GA4 prefers gclid for Google Ads data; HubSpot and our cookies read both.

## 2. Parameters

| Parameter | Meaning | Rule |
|---|---|---|
| `utm_source` | Who sent the visitor | From the vocabulary in §3 only |
| `utm_medium` | Channel type | From the vocabulary in §3 only |
| `utm_campaign` | `campaign_id` | From `campaign-registry.csv` |
| `utm_content` | Creative or variant | Paid search/social: the platform's dynamic ad ID (`{creative}`, `{AdId}`, `{{ad.id}}`). Manual links: `<format>_<variant>`, e.g. `doc_checklist_a`, `email_cta_hero`, `qr_gitex_stand`. |
| `utm_term` | Keyword | Search: `{keyword}` (ValueTrack). Social: the audience shorthand, e.g. `cfo_gcc_51_500`, `retarget_lp_30d`. |
| `utm_id` | Optional | Leave unset. GA4 can use it for cost-data import later. If ever set, it equals `campaign_id`. |

## 3. Source and medium vocabulary (closed list: add new values here first)

| utm_source | utm_medium | Use for | GA4 default channel group |
|---|---|---|---|
| `google` | `cpc` | Google Ads Search / Demand Gen | Paid Search (Demand Gen: Paid Other/Video) |
| `bing` | `cpc` | Microsoft Advertising | Paid Search |
| `linkedin` | `paid_social` | LinkedIn Sponsored Content, Document, Thought Leader, Conversation, Event ads | Paid Social |
| `meta` | `paid_social` | Facebook/Instagram, including click-to-WhatsApp | Paid Social |
| `linkedin` | `social` | Organic company-page or employee posts | Organic Social |
| `whatsapp` | `messaging` | Links sent in WhatsApp chats, broadcasts or status | Unassigned unless a custom channel group is set (see §6) |
| `email` | `hubspot` | HubSpot marketing emails, sequences and sales one-to-one templates | Unassigned unless a custom channel group is set (see §6) |
| `partner_center` | `referral` | Microsoft Partner Center profile and Marketplace listing-only offers | Referral |
| `clutch` | `referral` | Clutch profile links | Referral |
| `goodfirms` / `g2` | `referral` | Review-site profiles | Referral |
| `gbp` | `organic_local` | Google Business Profile website and appointment links (Dubai, Bengaluru) | Unassigned unless a custom channel group is set (see §6) |
| `event` | `offline` | QR codes and badge-scan follow-ups (GITEX, LEAP) | Unassigned unless a custom channel group is set (see §6) |
| `webinar` | `partner` | Co-hosted webinars where a partner sends the link | Unassigned unless a custom channel group is set (see §6) |

- `email` / `hubspot` follows the house convention (source = channel, medium = tool). It's deliberate, so don't "fix" it to `email` / `email`.
- For **GA4 reporting**, create a **custom channel group** "Aplica channels" so messaging, email, organic_local and offline each get a proper channel (§6).

## 4. Templates (copy and paste)

**Google Ads.** Put this in the campaign **Final URL suffix** (already in `google-ads/campaigns.csv`):
```
utm_source=google&utm_medium=cpc&utm_campaign=<campaign_id>&utm_term={keyword}&utm_content={creative}
```

**Microsoft Advertising.** Final URL suffix. Microsoft doesn't support `{creative}`; use `{AdId}`:
```
utm_source=bing&utm_medium=cpc&utm_campaign=<campaign_id>&utm_term={keyword}&utm_content={AdId}
```

**LinkedIn.** Add the parameters to the destination URL in each ad, or use the campaign-level "URL parameters" option if your account has it. LinkedIn's dynamic `{{CREATIVE_ID}}` macro needs checking in the UI [VERIFY]; if it isn't available, type the variant name.
```
?utm_source=linkedin&utm_medium=paid_social&utm_campaign=<campaign_id>&utm_content={{CREATIVE_ID}}&utm_term=<audience_shorthand>
```
For Lead Gen Forms there's no website click. Attribution comes from the LGF **hidden fields** (see `linkedin-ads.md` §5).

**Meta.** Put this in the ad's URL parameters field:
```
utm_source=meta&utm_medium=paid_social&utm_campaign=<campaign_id>&utm_content={{ad.id}}&utm_term={{adset.name}}
```
Ad set names must follow rule 1 (lowercase, underscores), because `{{adset.name}}` is passed through as written.

**HubSpot emails.** Turn on HubSpot's automatic UTM tracking for marketing emails, then set the campaign. For links you add by hand:
```
?utm_source=email&utm_medium=hubspot&utm_campaign=<campaign_id>&utm_content=<email_name>_<cta>
```

**WhatsApp** (sales and broadcast messages; shorten with the HubSpot link shortener if needed):
```
https://aplicatech.com/lp/<slug>?utm_source=whatsapp&utm_medium=messaging&utm_campaign=<campaign_id>&utm_content=<rep_initials>_<yyyymmdd>
```

**Partner Center / Marketplace listing**:
```
https://aplicatech.com/<page>?utm_source=partner_center&utm_medium=referral&utm_campaign=all_partner_center&utm_content=<offer_short_name>
```

**Clutch**:
```
https://aplicatech.com/?utm_source=clutch&utm_medium=referral&utm_campaign=all_reviews_profiles&utm_content=profile
```

**Event QR code** (e.g. GITEX 2026):
```
https://aplicatech.com/contact?utm_source=event&utm_medium=offline&utm_campaign=ae_gitex_2026&utm_content=qr_stand
```

## 5. Worked examples

| Scenario | Final link |
|---|---|
| Google ad, UAE e-invoicing, keyword "uae e-invoicing erp" | `https://aplicatech.com/lp/uae-e-invoicing-dynamics-365?utm_source=google&utm_medium=cpc&utm_campaign=ae_einvoicing_2027&utm_term=uae%20e-invoicing%20erp&utm_content=712345678901&gclid=…` (the suffix and gclid are added automatically) |
| Microsoft ad, Tally LP | `https://aplicatech.com/lp/tally-to-business-central?utm_source=bing&utm_medium=cpc&utm_campaign=in_tally_bc&utm_term=tally%20to%20erp&utm_content=81234567&msclkid=…` |
| LinkedIn Document Ad, NAV guide, GCC finance audience | `https://aplicatech.com/lp/nav-gp-to-business-central?utm_source=linkedin&utm_medium=paid_social&utm_campaign=gccin_navgp_migration&utm_content=doc_nav_guide_a&utm_term=fin_it_gcc_51_500` |
| HubSpot nurture email #2 for e-invoicing leads | `https://aplicatech.com/lp/uae-e-invoicing-dynamics-365?utm_source=email&utm_medium=hubspot&utm_campaign=ae_einvoicing_2027&utm_content=nurture2_cta_book` |
| WhatsApp follow-up from the India desk | `https://aplicatech.com/lp/business-central-partner-india?utm_source=whatsapp&utm_medium=messaging&utm_campaign=in_bc_partner&utm_content=rk_20270112` |

**Builder:** use the "UTM builder" tab in the registry sheet. The formula is:
```
=A2 & IF(ISNUMBER(SEARCH("?",A2)),"&","?") & "utm_source=" & B2 & "&utm_medium=" & C2 & "&utm_campaign=" & D2 & IF(E2<>"","&utm_content=" & E2,"") & IF(F2<>"","&utm_term=" & F2,"")
```
Columns: A = base URL, B = source, C = medium, D = campaign_id, E = content, F = term. Use Data validation dropdowns on B, C and D, sourced from the tables above and the registry.

## 6. GA4 custom channel group "Aplica channels" (Admin › Data display › Channel groups)

Rules are evaluated in this order:
1. Paid Search: source matches `google|bing` AND medium = `cpc`
2. Paid Social: medium = `paid_social`
3. Messaging (WhatsApp): medium = `messaging`
4. Email: source = `email` OR medium = `email`
5. Partner & Reviews: medium = `referral` AND source matches `partner_center|clutch|goodfirms|g2`
6. Local (GBP): medium = `organic_local`
7. Events: medium = `offline`
8. Then fall through to GA4's default definitions.

## 7. QA before any link goes live

- Open the link in an incognito window, then check:
  - GA4 DebugView / Realtime shows the right source, medium and campaign.
  - The `apl_lt` cookie contains the UTMs.
  - A test form submission creates a HubSpot contact whose `lt_utm_campaign` equals the `campaign_id`.
- Delete test contacts afterwards, or tag them `test`.
