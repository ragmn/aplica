# Deploying aplicatech.com on Netlify

Runbook for taking the site live on Netlify with Contentful campaign pages.
It covers setup, the pre-cutover checks, the DNS cutover and what to do after.

## How it works

- **Static site.** `next build` generates every page at build time, including
  the `/lp/<slug>` campaign pages from Contentful, `robots.txt` and `sitemap.xml`.
  Netlify serves the pages from its CDN.
- **Rebuild on publish.** When an editor publishes, unpublishes or deletes
  content in Contentful, a Contentful webhook calls a Netlify **build hook**.
  Netlify then rebuilds and redeploys the site, which takes about 2–4 minutes.
  If several publishes arrive during one build, Netlify runs only the latest
  queued build and marks the others "Skipped", so a burst of edits costs at most two builds.
- **Request-time code (Netlify Functions).** Only these routes run when a
  request arrives:
  - `/api/lead`: every form posts here; it sends leads to HubSpot plus the Teams/Slack alert.
  - `/api/download/[token]`: signed downloads of gated resources.
  - `/api/draft` and `/api/draft/disable`: Contentful preview (Draft Mode).

  There is no middleware or proxy, so no edge function runs on every request.
- **Redirects.**
  - Old WordPress URLs get 308/307 redirects from `next.config.ts`, using `lib/redirects.json`.
  - Removed sections answer **410 Gone**, served from `public/gone.html`. These
    rules, plus the `?action=login|register` clean-up, are Netlify rules in
    `netlify.toml`, generated from the same JSON file.
- **Next.js on Netlify.** Netlify detects Next.js and uses its OpenNext adapter
  automatically. No plugin needs to be installed. `next/image` goes through
  Netlify Image CDN.

## 1. Before you start

- [ ] The GitHub repository is **private**. Settings > General > Danger zone > Change visibility.
- [ ] The secrets in `.env.local` are ready. Copy `.env.local.example` to
      `.env.local` and fill it in. Never commit it.
- [ ] Accounts and IDs: HubSpot form GUIDs, GTM container, CookieYes,
      Cloudflare Turnstile, and Upstash Redis (free tier, recommended).

## 2. Create the Netlify site

1. Netlify > **Add new project** > **Import an existing project** > GitHub. Pick
   the repository and the `main` branch.
2. Netlify reads the build settings from `netlify.toml`. Check that it shows:
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Node 22 (set by `NODE_VERSION` in `netlify.toml`)
3. Before the first deploy, add the environment variables from section 3.
   Otherwise the first build has no Contentful pages and no HubSpot forms.
4. Deploy. The site is then live at `https://<project>.netlify.app`.

## 3. Environment variables

Add these in Netlify under **Project configuration > Environment variables**.
Use the same values for every deploy context unless the table says otherwise.
Tick **Contains secret values** for every row marked *secret*.

Pages are built ahead of time, so a **build** variable takes effect only after
a new deploy (Deploys > Trigger deploy > Deploy project). **Runtime** variables
are read by the API functions. Netlify also applies those to new deploys only,
so redeploy after changing them too.

| Variable | Used at | Secret | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | build | | `https://aplicatech.com` |
| `SITE_INDEXABLE` | build | | `false` until the DNS cutover, then delete it (section 9) |
| `NEXT_PUBLIC_GTM_ID` | build | | GTM container id |
| `NEXT_PUBLIC_COOKIEYES_ID` | build | | CookieYes site id |
| `NEXT_PUBLIC_MEETINGS_URL` | build | | HubSpot Meetings link |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | build | | Turnstile site key |
| `TURNSTILE_SECRET_KEY` | runtime | yes | Turnstile secret |
| `HUBSPOT_PORTAL_ID` | runtime | | |
| `HUBSPOT_CONTACT_FORM_GUID`, `HUBSPOT_LEAD_MAGNET_FORM_GUID`, `HUBSPOT_NEWSLETTER_FORM_GUID`, `HUBSPOT_CAMPAIGN_FORM_GUID` | runtime | | |
| `HUBSPOT_SUBSCRIPTION_TYPE_ID` | runtime | | Marketing opt-in |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | runtime | yes | Strongly recommended (see section 7) |
| `LEADS_TEAMS_WEBHOOK_URL` and/or `LEADS_SLACK_WEBHOOK_URL` | runtime | yes | Speed-to-lead alerts |
| `DOWNLOAD_SIGNING_SECRET` | runtime | yes | `openssl rand -hex 32`. **Required**, or downloads fail |
| `CONTENTFUL_SPACE_ID`, `CONTENTFUL_ENVIRONMENT` | build + runtime | | `master` |
| `CONTENTFUL_DELIVERY_TOKEN` | build + runtime | yes | Content Delivery API |
| `CONTENTFUL_PREVIEW_TOKEN` | runtime | yes | Content Preview API |
| `CONTENTFUL_PREVIEW_SECRET` | runtime | yes | Long random string, also used in the preview URL (section 5) |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | build | | Meta-tag tokens |

**Never** add `CONTENTFUL_MANAGEMENT_TOKEN`, `NETLIFY_BUILD_HOOK_URL` or
`NETLIFY_SCHEDULED_BUILD_HOOK_URL` to Netlify. They are only used by the
scripts on your machine or in GitHub Actions.

Netlify sets `CONTEXT` (`production`, `deploy-preview`, `branch-deploy`) by
itself, and `robots.txt` uses it. Deploy previews and branch deploys always
block crawlers.

## 4. Rebuild on Contentful publish (build hook and webhook)

1. In Netlify, go to **Project configuration > Build & deploy > Continuous
   deployment > Build hooks** and choose **Add build hook**. Name it
   `Contentful publish` and pick branch `main`. Copy the URL.
   Treat it as a secret: anyone who has it can start builds, and builds use up your credits.
2. Create or update the Contentful webhook. The script reads `CONTENTFUL_SPACE_ID`
   and `CONTENTFUL_MANAGEMENT_TOKEN` from `.env.local` and never prints the hook URL in full:

   ```bash
   node scripts/netlify/create-contentful-webhook.mjs "https://api.netlify.com/build_hooks/<id>"
   node scripts/netlify/create-contentful-webhook.mjs --list     # check (URLs masked)
   ```

   The script sets up a webhook named "Netlify — rebuild site on publish" with
   these settings:
   - **Topics:** Entry publish, unpublish and delete; Asset publish, unpublish and delete.
   - **Filter:** environment `master` only.
   - **Body:** a small JSON body.

   Running the script again updates the same webhook, for example after you regenerate the hook.
3. Test it: publish any entry, then open Netlify > Deploys. A build titled after
   the hook should start. Contentful keeps a delivery log under Settings >
   Webhooks > the webhook > Activity log.

**Tip for editors:** finish all the edits on a page, then publish. Use "Publish
with references" when blocks changed too. Every separate publish round can
cost a production deploy (see section 10).

## 5. Contentful preview (drafts)

In Contentful, go to **Settings > Content preview > Add content preview**. Name it
`Website`, tick the **Campaign page** content type, and set the preview URL to:

```
https://aplicatech.com/api/draft?secret=<CONTENTFUL_PREVIEW_SECRET>&slug={entry.fields.slug}
```

Before the cutover, use the `https://<project>.netlify.app` origin instead.
Draft Mode bypasses the static pages, so drafts render live through a function,
and a banner on the page lets the editor leave preview.

## 6. Campaign start and end dates (optional daily check)

Pages are built ahead of time, so a campaign's `startDate` and `endDate` only
take effect at the next build. Running a daily build regardless would cost up
to 30 production deploys a month, which is more than the Free plan allows. The
simplest free option is a daily **check** that builds only when a date boundary
was actually crossed:

1. In Netlify, add a second build hook named `Scheduled campaign dates` on
   branch `main`. A separate hook makes these builds easy to spot in the deploy list.
2. In GitHub, go to repo Settings > Secrets and variables > Actions and add
   these secrets: `CONTENTFUL_SPACE_ID`, `CONTENTFUL_DELIVERY_TOKEN` and
   `NETLIFY_SCHEDULED_BUILD_HOOK_URL`.
3. Add `.github/workflows/campaign-dates.yml`:

   ```yaml
   name: Campaign date check
   on:
     schedule:
       - cron: '10 0 * * *'   # 00:10 UTC daily (04:10 Dubai, 05:40 India)
     workflow_dispatch: {}
   jobs:
     check:
       runs-on: ubuntu-latest
       timeout-minutes: 5
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with:
             node-version: 22
         - run: node scripts/netlify/trigger-scheduled-build.mjs
           env:
             CONTENTFUL_SPACE_ID: ${{ secrets.CONTENTFUL_SPACE_ID }}
             CONTENTFUL_DELIVERY_TOKEN: ${{ secrets.CONTENTFUL_DELIVERY_TOKEN }}
             NETLIFY_SCHEDULED_BUILD_HOOK_URL: ${{ secrets.NETLIFY_SCHEDULED_BUILD_HOOK_URL }}
   ```

   Each run is one Contentful API call and takes under a minute of GitHub
   Actions time. A private repo gets 2,000 free minutes a month.

To test locally, run `node scripts/netlify/trigger-scheduled-build.mjs --dry-run`.

If you don't want automation, editors can republish the page on its start date
instead, or unpublish it on its end date.

## 7. Leads on Netlify Functions

- The visitor's IP comes from `x-nf-client-connection-ip`, and the country
  comes from Netlify's `x-nf-geo` header. The country is only used to route
  leads that have no country field.
- Teams/Slack notifications run after the response is sent (`after()`, which
  the Netlify adapter supports). Each webhook call times out after 5 seconds.
- Each function instance keeps its own memory, and instances are recycled. So
  **without Upstash**, the rate limit (5 per 10 minutes per IP) and the
  duplicate check only work within one instance, and the lead backup exists
  only in the function logs (Netlify keeps those for a limited time). **Set up
  Upstash Redis (free tier)** and add the two `UPSTASH_*` variables. Leads are
  then backed up durably to the `leads:backup` list before they are sent to HubSpot.
- Gated files in `private/downloads/` are bundled with the function by Next
  file tracing and by `[functions] included_files`. Keep each file a few MB at
  most, because function responses are limited in size.

## 8. Pre-cutover checklist (on the Netlify URL)

- [ ] **Baselines:** export the last 3–12 months of GA4 landing pages, Google
      Search Console Performance (pages and queries) and Coverage. Also save
      the current `sitemap_index.xml` URL list.
- [ ] **Deploy preview check.** Open a pull request so Netlify builds a deploy
      preview, then run:
      ```bash
      node scripts/check-redirects.mjs https://deploy-preview-<n>--<project>.netlify.app --netlify --robots=disallow
      ```
      All checks must pass. `--netlify` adds the 410 and `?action=` rules,
      which only exist on Netlify.
- [ ] **Production URL check** (with `SITE_INDEXABLE=false` still set):
      ```bash
      node scripts/check-redirects.mjs https://<project>.netlify.app --netlify --robots=disallow
      ```
- [ ] **Known risk to watch: 410 vs 404.** If gone URLs return 404 instead of
      410, the 410 rules in `netlify.toml` were not applied. Search engines
      drop 404s too, just a little more slowly, so this is acceptable. Note it
      and move on.
- [ ] **Known risk to watch: `?action=` redirect loop.** If a
      `?action=login` URL shows a redirect loop, delete the two `query` rules
      from `lib/redirects.json` `stripQuery` and run
      `node scripts/netlify/sync-netlify-redirects.mjs`. The canonical tags
      already cover those URLs.
- [ ] `/sitemap.xml` lists the pages and the indexable `/lp/*` pages, and `/robots.txt` blocks crawling on previews.
- [ ] **Test lead.** Submit the contact form, a gated download and a campaign
      form. Check that:
      - the contact appears in HubSpot with UTM and attribution fields;
      - the Teams/Slack alert arrives;
      - the download link works;
      - the thank-you page loads.

      Turnstile: add `aplicatech.com`, `www.aplicatech.com` and the
      `*.netlify.app` host to the widget's hostname list.
- [ ] **GTM Preview / Tag Assistant:** consent defaults, GA4 page_view, form
      `generate_lead`, the click events and `page_not_found` (open a missing URL).
- [ ] **Contentful:** publish a test change and confirm it is live about 3 minutes later. Then test the preview link.

## 9. Cutover (DNS)

1. 24–48 hours before, lower the TTL of the `@` and `www` records at your
   current DNS provider to 300 seconds.
2. In Netlify, go to **Domain management > Add a domain** and add
   `aplicatech.com`. Netlify adds `www` as well. Make `aplicatech.com` the
   **primary domain**; requests to `www` and to the `netlify.app` address are
   then redirected to it.
3. At the DNS provider, keep the MX, SPF, DKIM and other email records exactly as they are:
   - `@`: ALIAS/ANAME/flattened CNAME to `apex-loadbalancer.netlify.com`. If
     your provider does not support that, use an A record to `75.2.60.5`.
   - `www`: CNAME to `<project>.netlify.app`.
4. Wait for **HTTPS**. Netlify issues a Let's Encrypt certificate once DNS
   resolves. Check under Domain management > HTTPS.
5. **Allow indexing:** delete `SITE_INDEXABLE` in Netlify (or set it to `true`),
   then trigger a deploy. Then check:
   ```bash
   node scripts/check-redirects.mjs https://aplicatech.com --netlify --robots=allow
   ```
6. Update the Contentful preview URL (section 5) to `https://aplicatech.com`.

## 10. After the cutover

- [ ] Google Search Console: submit `https://aplicatech.com/sitemap.xml`, and
      use URL Inspection on the homepage and the key service pages.
- [ ] Bing Webmaster Tools: import the site from GSC and submit the sitemap.
      For **IndexNow**:
      1. Generate a key in Bing Webmaster Tools.
      2. Add `public/<key>.txt`, containing the key, to the repo and deploy.
      3. POST the changed URLs to `https://api.indexnow.org/indexnow`.

      Alternatively, use Bing's URL submission tool.
- [ ] Watch for 404s: GA4 > Explore, event `page_not_found`, broken down by
      `page_path` and `page_referrer`. Add any missing legacy URLs to
      `lib/redirects.json`.
- [ ] Check GSC Pages > "Not found (404)" and "Page with redirect" weekly for the first 6 weeks.
- [ ] Compare against the baselines after 2, 4 and 8 weeks.

## 11. Netlify plan, limits and the cost of rebuild-on-publish

Each Contentful publish round triggers one **production deploy**. A build takes
about 2–4 minutes (install from cache, `next build`, upload). What a deploy
costs depends on which kind of Free plan the Netlify account is on:

| | Credit-based Free (new accounts) | Legacy Free (older accounts) |
|---|---|---|
| Monthly allowance | 300 credits, hard limit | 300 build minutes, 100 GB bandwidth, 125k function requests |
| One production deploy | 15 credits | about 2–4 build minutes |
| Deploy previews, branch deploys, failed or skipped builds | free | use build minutes |
| Other usage | bandwidth 20 credits/GB, web requests 2 credits per 10k, function compute 10 credits/GB-hour | within the allowances above |
| When the allowance runs out | **the site is paused ("Site not available") until the next month** | builds stop; overage rules apply |

**What this means here:**
- **Credit-based Free.** 300 credits buy at most 20 production deploys a month,
  before any traffic. A realistic month looks like this: 10 deploys (150) +
  ~4 GB bandwidth (80) + ~100k requests (20) + functions (a few) ≈ **255
  credits**. That leaves room for roughly **8–10 publish rounds a month**,
  counting code pushes to `main`. If credits run out, the whole site goes
  offline, so leads are lost. To keep within the limit:
  - batch your edits;
  - publish once per working session;
  - preview drafts instead of publishing to check them;
  - keep the daily date check (section 6) instead of a daily build;
  - watch **Usage** in Netlify.

  For a lead-generating site, the **Personal plan ($9/month, 1,000 credits)**
  removes this risk. It allows about 50 deploys a month plus normal traffic.
- **Legacy Free.** 300 build minutes ÷ ~3 minutes ≈ **100 builds a month**. That is plenty.

Check which plan the account is on under **Team settings > Billing**.

**Contentful Free:**
- 25 content types and 2 locales.
- 100K API calls a month. Each build makes a handful of GraphQL calls, and the daily date check makes one, so builds are not a concern.
- Webhooks are available.

## 12. Changing redirects later

1. Edit `lib/redirects.json`.
2. If you changed `gone` or `stripQuery`, run
   `node scripts/netlify/sync-netlify-redirects.mjs`.
   `--check` reports whether `netlify.toml` is up to date.
3. Commit both files and push.
4. Verify on the deploy preview:
   `node scripts/check-redirects.mjs <preview-url> --netlify --robots=disallow`.

`netlify.toml` must be committed, because Netlify reads it before the build
starts. When a country hub page such as `/saudi-arabia` is built, delete its
temporary 307 rule. Otherwise the redirect hides the new page.
