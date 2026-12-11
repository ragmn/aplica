# Campaign landing pages in Contentful

Campaign landing pages live at **aplicatech.com/lp/&lt;slug&gt;**. Marketers build them in Contentful from ready-made blocks; no developer is needed for a new campaign. The rest of the website (home, solutions, case studies and so on) is not in Contentful.

- **Part A** is for marketers: how pages work, how to create one, and what each block is for.
- **Part B** is for developers: the content model, scripts, environment variables and limits.

---

## Part A: Marketers

### A1. How it works

1. You edit entries in Contentful (space "contentful-test", environment `master`).
2. When you click **Publish**, Contentful tells Netlify to rebuild the website.
3. About **2–4 minutes** later the new version is live. Until then, the public sees the previous version.
4. To check a page before it goes live, use **Open preview** (see A6). Preview shows drafts straight away, with no rebuild.

Things to know:

- **Every Publish starts a rebuild.** Finish your edits, then publish them together. Avoid publishing one block at a time while you are still writing.
- **Start and end dates take effect at the next rebuild,** not at midnight on the day. A scheduled rebuild runs once a day, so a page can go live or end up to a day late. If timing matters, publish any small change on the day to trigger a rebuild.
- The page form sends leads to **HubSpot**. The site adds the campaign ID, variant and UTMs to every lead automatically.

### A2. Create a new campaign page (step by step)

The fastest way is to duplicate a seeded page that is close to what you need.

1. **Register the campaign ID first.** Add a row to `marketing/campaign-registry.csv` (ask the web team if you cannot edit it). The format is `<market>_<theme>[_<year>]`: lowercase with underscores, 40 characters or fewer, for example `ae_bc_partner` or `in_tally_bc`. See `marketing/utm-conventions.md`.
2. In Contentful, open **Content**, filter by **Campaign page** and open the closest page, for example "Business Central partner UAE".
3. Click **⋯ → Duplicate**. Then change these fields:
   - **Internal name**, for example "Business Central partner KSA – Google Search".
   - **Page type**: Landing page, Webinar / event, Resource download or Offer / assessment.
   - **Status**: leave it on `draft` for now.
   - **URL slug**: lowercase with hyphens, for example `business-central-partner-ksa`. Don't change it once ads point to it.
   - **Campaign ID**: exactly the ID you registered. It must equal `utm_campaign` in every ad link.
   - **Market**: this sets the office, phone, WhatsApp and currency shown. India only means Bengaluru and INR. Any GCC market means Dubai.
   - **Product** and **Audience**.
4. **Hero:** the duplicate still links to the *original* hero. Click the hero card, choose **⋯ → Duplicate** (or create a new **Hero**), edit the headline so it matches the ad, then link the new hero instead. Do the same for any block whose text you change. Shared blocks such as "Shared – company stats" can stay linked.
5. **Sections:** add, remove and reorder blocks. Aim for **3 to 5 blocks** (see A4). Fewer, sharper sections convert better.
6. **Lead form:** keep "D365 enquiry form" unless the campaign needs different fields.
7. **SEO settings:** create a new SEO entry with a title (60 characters or fewer) and a description (160 characters or fewer). Keep **noindex ON** for paid campaigns (see A5).
8. **FAQs:** add 3–6 questions that buyers really ask.
9. Click **Publish** with status still `draft`, then **Open preview** to check the page (A6).
10. Work through the **pre-launch checklist** (A8). Then set **Status = live** and **Publish**. The page is public in about 2–4 minutes.

To stop a campaign, set **Status = paused** (temporary) or **expired** (finished), fill in **Redirect to** (for example `/solutions/business-central`) and publish. Visitors and old ad clicks then land somewhere useful instead of a 404.

### A3. Page fields at a glance

| Field | What to enter |
|---|---|
| Internal name | Only visible in Contentful |
| Page type | What kind of page this is. Reported to analytics as `lp_type` |
| Status | `draft` (not public), `live` (public), `paused` / `expired` (not public; redirects if "Redirect to" is set) |
| URL slug | `/lp/<slug>`. Lowercase, numbers and hyphens |
| Campaign ID | `utm_campaign`. Lowercase and underscores; must be in the campaign registry |
| Market | One or more of UAE, KSA, Qatar, Oman, Kuwait, Bahrain, GCC, India |
| Product / Audience | Analytics dimensions |
| Hero | Required. Headline, promise and buttons |
| Sections | The blocks, top to bottom |
| Lead form | Usually "D365 enquiry form" |
| Offer (download) | Optional gated file delivered after the form |
| FAQs | Shown at the bottom of the page and added to Google FAQ markup |
| SEO settings | Title, description, noindex |
| Sticky mobile CTA bar | Call / WhatsApp / form bar on phones (keep it on) |
| Start / End date | Optional. Applied at the next rebuild (see A1) |
| Redirect to | Where to send visitors when the page is paused, expired or past its end date |
| A/B variant of / Variant key | Only for A/B tests (see A7) |
| HubSpot campaign ID | Optional |

### A4. Block catalogue

Every block has an **Internal name** (only visible in Contentful) and usually a **Title** (the heading on the page).

**List fields hold one item per line.** Type an item and press **Enter** to add the next one. Some lists split each line into two parts with a vertical bar, written `Title | Description`, for example:

```
Manual VAT returns | Finance spends days reconciling spreadsheets.
```

Each line can be at most 256 characters.

| Block | Use it for | When | How to fill it |
|---|---|---|---|
| **Hero** (not a section; linked in the Hero field) | Headline, promise, 3–5 bullets, buttons, form beside it | Every page | Match the headline to the ad. Button action: `form` (scroll to form), `meeting` (booking link), `whatsapp`, `call`, `url` |
| **Pain points** | Problems the visitor recognises | Near the top, almost always | `Title \| Description` per line, 3–6 items |
| **Process steps** | How the engagement works | After the pain points | `Step \| What happens` per line, 3–6 steps |
| **Stats** | Headline numbers | Once per page at most | `Value \| Label`, for example `200+ \| Dynamics implementations`. Only approved company figures; reuse "Shared – company stats" |
| **Proof (badges and logos)** | Microsoft credentials and client logos | Mid-page | Badges one per line. Never "Solutions Partner" until confirmed. Logos only with client permission |
| **Case studies** | Cards linking to case studies on the website | Mid-page | Tick up to 3 |
| **Testimonial** | Client quotes | Mid-page | Tick approved website testimonials, or type one approved quote |
| **Comparison table** | Side-by-side comparison, for example Tally vs Business Central | Migration and upgrade pages | Column headings one per line (the first labels the row names). Rows: `Row label \| cell \| cell`. `yes` / `no` show a tick / dash |
| **Packages** | Fixed-scope packages with "from" prices | Offer pages, once prices are approved | JSON. See the help text under the field. Currencies USD, AED, SAR, INR |
| **Rich text** | A short free-form explanation | Rarely | Headings, lists, links. Keep it short |
| **Video** | One YouTube video (loads only when clicked) | When you have a strong video | The 11-character video ID |
| **CTA banner** | A bold call-to-action band | Mid-page and/or at the end | Title = the ask, plus buttons |
| **Lead magnet** | Promotes a gated download; the button scrolls to the form | Resource pages | Pick the download. Also set it as the page's **Offer** |
| **FAQ** | A group of questions inside the page | Rarely (use the page's FAQs field instead) | Link FAQ entries |
| **Regional contact** | Office address, phone and WhatsApp | Multi-market pages, or when phone leads matter | Office `auto` picks it from the page's market |

A good default order: **Hero → Pain points → Process steps → Proof or Case studies → CTA banner**, then the FAQs.

### A5. Search engines (noindex)

- **Paid campaign pages: noindex ON** (the default). They are built for ad traffic and should not compete with the main website in Google.
- Turn noindex OFF only for a page meant to rank organically, and agree it with the web team first.
- A/B variants are always noindex, whatever the setting says.

### A6. Preview

1. Open the campaign page entry and click **Open preview → Aplica website**.
2. The page opens on the live site in **preview mode**, with a yellow banner, and shows the latest saved draft. It works even for pages that have never been published.
3. Click **Exit preview** in the banner when you are done.

If preview says "Invalid token", the preview secret in Contentful and Netlify no longer match. Ask the web team.

### A7. A/B tests

1. Duplicate the live page. Give the copy a new **slug** (for example `business-central-partner-uae-b`) and keep the **same Campaign ID**.
2. Set **A/B variant of** to the original page and **Variant key** to `B` (the original is `A` by default).
3. Change one thing only, such as the headline, the offer or the form length.
4. In Google Ads, use **Experiments** (custom experiment, 50/50 split) with the variant URL as the experiment's final URL.
5. Compare results in GA4 or HubSpot by `variant_id`. When you have a winner, copy it into the original and set the variant to `expired` with **Redirect to** = the original URL.

### A8. Pre-launch checklist

- [ ] Campaign ID is in `marketing/campaign-registry.csv` and matches `utm_campaign` in every ad link.
- [ ] The preview looks right on a phone and on a desktop. The headline matches the ad.
- [ ] Every claim and number is approved. No "Solutions Partner" claim. Logos and quotes have client permission.
- [ ] SEO title (60 characters or fewer) and description (160 or fewer) are filled in. noindex is ON for paid traffic.
- [ ] **Test lead:** submit the form once, on the live URL with `?utm_source=test&utm_medium=test&utm_campaign=<campaign_id>`. Then:
  - the contact appears in **HubSpot** with the campaign ID and UTMs
  - you land on the **thank-you page**
  - the team receives the lead notification
- [ ] **GTM preview** (Tag Assistant): `page_context` shows `campaign_id`, `variant_id`, `lp_type`, `market` and `product`, and the form fires `form_submit` / `generate_lead`.
- [ ] Phone, WhatsApp and booking buttons open the right office.
- [ ] Status = **live**, then **Publish**. Wait 2–4 minutes and check the public URL in a private window.
- [ ] Delete the test contact in HubSpot.

---

## Part B: Developers

### B1. Content model (20 of 25 content types)

The model is defined in code in `scripts/contentful/model.mjs` (single source of truth) and applied with `setup-model.mjs`. All fields are **non-localized**: the space's second locale is not used.

| # | Content type id | GraphQL type | Purpose |
|---|---|---|---|
| 1 | `campaignPage` | `CampaignPage` | The page (slug, campaignId, pageType, status, market, links) |
| 2 | `seoMeta` | `SeoMeta` | SEO title (60 max), description (160 max), noindex (default on), canonical, OG image |
| 3 | `heroBlock` | `HeroBlock` | Headline, bullets, two CTAs, trust line, form placement, image |
| 4 | `formConfig` | `FormConfig` | Lead form (JSON fields, labels, optional HubSpot GUID / meetings URL / lead value) |
| 5 | `leadMagnet` | `LeadMagnet` | Gated download (`assetId` must be an id in `data/content.ts` leadMagnets) |
| 6 | `faqItem` | `FaqItem` | Question and answer |
| 7–20 | `painPointsBlock`, `statsBlock`, `processBlock`, `proofBlock`, `caseStudyRefsBlock`, `testimonialBlock`, `comparisonTableBlock`, `pricingPackagesBlock`, `richTextBlock`, `videoBlock`, `ctaBannerBlock`, `leadMagnetBlock`, `faqBlock`, `regionalContactBlock` | `PainPointsBlock` … | Section blocks for `campaignPage.sections` |

**Total: 20 content types; the free-plan limit is 25, so 5 are free for future needs.** `setup-model.mjs` refuses to run if the model grows past 22 (it keeps 3 types of headroom) or if the space would exceed 25.

Encoding conventions (the parsers live in `lib/cms/contentful.ts`):

- `Array<Symbol>` lists of `Title | Description` (pain points, steps), `Value | Label` (stats) and `Label | cell | cell` (comparison rows). Each item is at most 256 characters.
- JSON `Object` fields: `formConfig.fields` (array of `{name,label,type,required,width,placeholder,options,defaultValue,autoComplete}`) and `pricingPackagesBlock.packages` (array of `{name,summary,priceFrom:{USD,AED,SAR,INR},priceNote,features[],highlighted,ctaLabel}`).
- `caseStudyRefsBlock.caseStudySlugs`, `testimonialBlock.testimonialIds` and `leadMagnet.assetId` reference site data (`data/*.ts`). Their `in` validations are read from those files when `setup-model.mjs` runs, so **re-run it after adding a case study, testimonial or lead magnet**.
- Contentful GraphQL rule: a field id must have the same GraphQL type in every type that uses it (`title`, `intro`, `items`, `footnote`, `eyebrow` are always String or [String]; rich text lives only in `content`).
- Multi-type link fields (`sections`) resolve to a union, so the query reads `... on Entry { sys { id } }`, not `sys` directly.
- Single-type links (`seo`, `hero`, `form`, `offer`, `variantOf`, `leadMagnet`, `faq`, `questions`) carry `linkContentType` validations, so GraphQL returns concrete types.

Adding a block type: add it in `model.mjs` and `BLOCK_TYPES`, run `setup-model.mjs`, then add the fragment in `lib/contentful/queries.ts`, the raw type in `lib/contentful/types.ts`, a case in `section()` in `lib/cms/contentful.ts`, the `CmsSection` union member in `lib/cms/types.ts` and a case in `components/campaign/SectionRenderer.tsx`.

### B2. Scripts

All scripts use Node 22+, ESM and no dependencies. They read `.env.local` and never print tokens. CMA requests are spaced 200 ms apart and retried on 429 (`X-Contentful-RateLimit-Reset`) and 5xx.

```bash
node scripts/contentful/setup-model.mjs            # create/update + activate content types and editor interfaces (idempotent)
node scripts/contentful/setup-model.mjs --dry-run  # show what would change
node scripts/contentful/seed.mjs                   # upsert + publish the form, lead magnets, shared blocks and 6 draft pages
node scripts/contentful/seed.mjs --only-missing    # create missing seed entries only (safe after marketers edit)
node scripts/contentful/setup-preview.mjs [https://aplicatech.com]   # Content preview URL for campaignPage
```

- `setup-model.mjs` only adds and updates fields. It never deletes a field that holds content: fields not in the model are kept and reported. To remove a field, omit it, then delete it in the Contentful UI.
- `seed.mjs` uses fixed entry ids (`lp-uae-einvoicing`, `hero-…`, `seo-…`, `faq-…`, `form-d365-enquiry`, `lm-<assetId>`, `block-stats-company`, `block-proof-credentials`, `block-regional-contact`). A plain re-run overwrites marketer edits to those entries with the seed copy, so use `--only-missing` once the pages are in use.
- Seeded pages: `/lp/uae-e-invoicing-dynamics-365`, `/lp/business-central-partner-uae`, `/lp/business-central-partner-india`, `/lp/nav-gp-to-business-central`, `/lp/tally-to-business-central` and `/lp/ax-to-dynamics-365-finance-operations`. All have status `draft` and noindex ON.
- The Contentful → Netlify build-hook webhook is created by `scripts/netlify/create-contentful-webhook.mjs`; the daily scheduled build is `scripts/netlify/trigger-scheduled-build.mjs`. See `DEPLOYMENT.md`.

### B3. Environment variables

| Variable | Where | Used by |
|---|---|---|
| `CONTENTFUL_SPACE_ID` | Netlify + `.env.local` | site + scripts |
| `CONTENTFUL_ENVIRONMENT` | Netlify + `.env.local` (default `master`) | site + scripts |
| `CONTENTFUL_DELIVERY_TOKEN` | Netlify + `.env.local` | build (published content) |
| `CONTENTFUL_PREVIEW_TOKEN` | Netlify + `.env.local` | `/api/draft` and Draft Mode renders |
| `CONTENTFUL_PREVIEW_SECRET` | Netlify + `.env.local` | `/api/draft?secret=…`. Must match the Contentful preview URL |
| `CONTENTFUL_MANAGEMENT_TOKEN` | `.env.local` only (**never in Netlify**) | the scripts in this folder |
| `HUBSPOT_CAMPAIGN_FORM_GUID` | Netlify | default HubSpot form for campaign pages (falls back to `HUBSPOT_CONTACT_FORM_GUID`) |
| `CONTENTFUL_CACHE_SCOPE` | optional | overrides the Data Cache scope (see B4) |

### B4. Rendering: static generation and rebuild on publish

- `app/(campaign)/lp/[slug]/page.tsx` is statically generated. `generateStaticParams` returns every published page with status `live`, `paused` or `expired` (`listCampaignRoutes()`). Live pages render; paused, expired and ended pages render their redirect or a 404. There is **no ISR** and no revalidation webhook. A Contentful publish triggers the Netlify build hook, and the new deploy contains the new content.
- If Contentful errors during the build, `generateStaticParams` throws and the **build fails**, so Netlify keeps the previous deploy live instead of shipping a site without its campaign pages.
- `dynamicParams` stays `true` (the default) so **Draft Mode can render entries that were never published**. With `dynamicParams = false`, slugs outside `generateStaticParams` are rejected before the page runs on some deployment paths. Public requests for unknown slugs are rejected by `isPublishedCampaignSlug()`, which checks the Data-Cached route list (one Contentful call per deploy, not one per bot request). The 404 is then cached like any static render.
- **Data Cache across builds:** published fetches use `cache: 'force-cache'`. Next.js keeps the Data Cache in `.next/cache/fetch-cache`, which Netlify restores between builds, and entries never expire. `lib/contentful/client.ts` therefore sends an `X-Aplica-Cache-Scope` header that is part of the cache key: Netlify's `DEPLOY_ID` / `BUILD_ID`, or a per-process value for other builds. A rebuild never reads an earlier build's content.
- **Start/end dates** are evaluated at build time. They take effect at the next build, so run a daily scheduled build (see `DEPLOYMENT.md`).
- Preview: Contentful "Open preview" → `https://aplicatech.com/api/draft?secret=<CONTENTFUL_PREVIEW_SECRET>&slug={entry.fields.slug}` (configured by `setup-preview.mjs`). It validates the secret, checks the slug exists in the Preview API, enables Draft Mode and redirects to `/lp/<slug>`. Draft Mode requests use the preview token with `no-store`. To preview on a Netlify deploy preview, run `setup-preview.mjs https://<deploy-preview-host>`; that replaces the URL, so run it again with the production domain afterwards.

### B5. Free-plan limits and API budget

| Limit (Contentful free) | Our usage |
|---|---|
| 25 content types | 20 |
| 2 locales | 1 used (en-US); kn-IN unused, all fields non-localized |
| ~100K API calls / month (CDA + CPA + GraphQL) | see below |
| CMA rate limit ~7 req/s | scripts throttle to 5 req/s |

API calls per build: about **(number of published pages) + 3**. That is the route list, the sitemap list and one GraphQL query per page; `generateMetadata` and the page share one fetch via React `cache()`. With 30 pages, 10 publishes a day and 1 scheduled build a day, that is roughly 11 × 33 × 30 ≈ **11K calls/month**. Preview adds 2 calls per preview open, plus 1 per refresh. Live visitors cost **0 calls**, because pages are static HTML. Bot requests for unknown `/lp/*` slugs cost at most one cached list call per deploy.

Commercial use: Contentful's free plan terms do not cover commercial use. The owner has accepted this risk for now; move to a paid plan before scaling.
