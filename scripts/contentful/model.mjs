/**
 * Contentful content model for campaign landing pages — the single source of truth.
 *
 * Applied to the space by `node scripts/contentful/setup-model.mjs` (idempotent).
 * Must stay in step with lib/contentful/queries.ts (GraphQL fields) and the
 * parsers in lib/cms/contentful.ts.
 *
 * Rules:
 * - Free plan: max 25 content types. This model uses 20 (6 page/shared + 14 blocks).
 * - Every field is NON-localized (the second locale is unused).
 * - GraphQL: a field id must map to the same GraphQL type in every content type
 *   (Symbol and Text are both String; Array<Symbol> is [String]).
 * - Lists that the site splits into "title + description" use one line per item:
 *   "Title | Description" (Array<Symbol>, max 256 characters per item).
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT } from './lib.mjs'

/* ─── Values read from the site's data files (fallbacks if parsing fails) ───── */

function idsFrom(file, startMarker, key, fallback) {
  try {
    const src = readFileSync(join(ROOT, file), 'utf8')
    const start = startMarker ? src.indexOf(startMarker) : 0
    if (start === -1) return fallback
    const re = new RegExp(`^\\s{4}${key}: '([a-z0-9-]+)'`, 'gm')
    const out = [...src.slice(start).matchAll(re)].map((m) => m[1])
    return out.length ? Array.from(new Set(out)) : fallback
  } catch {
    return fallback
  }
}

export const LEAD_MAGNET_IDS = idsFrom('data/content.ts', 'export const leadMagnets', 'id', [
  'cost-guide',
  'roi-calculator',
  'migration-checklist',
])
export const CASE_STUDY_SLUGS = idsFrom('data/caseStudies.ts', 'export const caseStudies', 'slug', [])
export const TESTIMONIAL_IDS = idsFrom('data/testimonials.ts', 'export const testimonials', 'id', [])

/* ─── Shared vocabularies (mirror lib/cms/types.ts) ─────────────────────────── */

export const PAGE_TYPES = ['Landing page', 'Webinar / event', 'Resource download', 'Offer / assessment']
export const STATUSES = ['draft', 'live', 'paused', 'expired']
export const MARKETS = ['UAE', 'KSA', 'Qatar', 'Oman', 'Kuwait', 'Bahrain', 'GCC', 'India']
export const PRODUCTS = ['BC', 'F&O', 'CRM', 'Upgrade', 'E-invoicing', 'Support', 'Copilot/AI', 'Power Platform']
export const AUDIENCES = ['SMB', 'Mid-market', 'Enterprise']
export const CTA_ACTIONS = ['form', 'meeting', 'whatsapp', 'call', 'url']
export const OFFICES = ['auto', 'uae', 'india', 'both']

export const BLOCK_TYPES = [
  'painPointsBlock',
  'statsBlock',
  'processBlock',
  'proofBlock',
  'caseStudyRefsBlock',
  'testimonialBlock',
  'comparisonTableBlock',
  'pricingPackagesBlock',
  'richTextBlock',
  'videoBlock',
  'ctaBannerBlock',
  'leadMagnetBlock',
  'faqBlock',
  'regionalContactBlock',
]

/* ─── Field builders ─────────────────────────────────────────────────────────
 * Each builder returns { field, control }: `field` goes into the content type,
 * `control` into its editor interface (widget + help text).
 */

const base = (id, name, type, o = {}) => ({
  field: {
    id,
    name,
    type,
    localized: false,
    required: Boolean(o.required),
    validations: o.validations ?? [],
    disabled: false,
    omitted: false,
    ...(o.items ? { items: o.items } : {}),
    ...(o.linkType ? { linkType: o.linkType } : {}),
    ...(o.defaultValue !== undefined ? { defaultValue: { 'en-US': o.defaultValue } } : {}),
  },
  control: {
    fieldId: id,
    widgetNamespace: 'builtin',
    widgetId: o.widget,
    settings: { helpText: o.help ?? '', ...(o.settings ?? {}) },
  },
})

const symbol = (id, name, help, o = {}) =>
  base(id, name, 'Symbol', {
    ...o,
    help,
    widget: o.widget ?? (o.in ? 'dropdown' : 'singleLine'),
    validations: [...(o.in ? [{ in: o.in }] : []), ...(o.validations ?? [])],
  })

const text = (id, name, help, o = {}) => base(id, name, 'Text', { ...o, help, widget: 'multipleLine' })

const bool = (id, name, help, o = {}) =>
  base(id, name, 'Boolean', {
    ...o,
    help,
    widget: 'boolean',
    settings: { trueLabel: o.trueLabel ?? 'Yes', falseLabel: o.falseLabel ?? 'No' },
  })

const date = (id, name, help) => base(id, name, 'Date', { help, widget: 'datePicker', settings: { format: 'dateonly' } })

const number = (id, name, help, o = {}) => base(id, name, 'Number', { ...o, help, widget: 'numberEditor' })

const json = (id, name, help) => base(id, name, 'Object', { help, widget: 'objectEditor' })

/** One value per line (tag editor keeps commas inside items intact). */
const list = (id, name, help, o = {}) =>
  base(id, name, 'Array', {
    ...o,
    help,
    widget: o.in ? 'checkbox' : 'tagEditor',
    items: {
      type: 'Symbol',
      validations: [...(o.in ? [{ in: o.in }] : []), ...(o.itemValidations ?? [])],
    },
    validations: o.max ? [{ size: { max: o.max, ...(o.min ? { min: o.min } : {}) } }] : o.validations,
  })

const entryLink = (id, name, help, types, o = {}) =>
  base(id, name, 'Link', {
    ...o,
    help,
    widget: 'entryLinkEditor',
    linkType: 'Entry',
    validations: [{ linkContentType: types }],
  })

const entryLinks = (id, name, help, types, o = {}) =>
  base(id, name, 'Array', {
    ...o,
    help,
    widget: 'entryLinksEditor',
    settings: { bulkEditing: false, showLinkEntityAction: true, showCreateEntityAction: true },
    items: { type: 'Link', linkType: 'Entry', validations: [{ linkContentType: types }] },
    validations: o.max ? [{ size: { max: o.max } }] : [],
  })

const imageLink = (id, name, help, o = {}) =>
  base(id, name, 'Link', {
    ...o,
    help,
    widget: 'assetLinkEditor',
    linkType: 'Asset',
    validations: [{ linkMimetypeGroup: ['image'] }],
  })

const imageLinks = (id, name, help, o = {}) =>
  base(id, name, 'Array', {
    ...o,
    help,
    widget: 'assetLinksEditor',
    items: { type: 'Link', linkType: 'Asset', validations: [{ linkMimetypeGroup: ['image'] }] },
    validations: o.max ? [{ size: { max: o.max } }] : [],
  })

const richText = (id, name, help) =>
  base(id, name, 'RichText', {
    help,
    widget: 'richTextEditor',
    validations: [
      {
        enabledMarks: ['bold', 'italic'],
        message: 'Only bold and italic are supported.',
      },
      {
        enabledNodeTypes: [
          'heading-2',
          'heading-3',
          'heading-4',
          'ordered-list',
          'unordered-list',
          'hr',
          'blockquote',
          'table',
          'hyperlink',
        ],
        message: 'Use headings, lists, quotes, tables and links. Embedded entries and images are not supported here.',
      },
    ],
  })

/* ─── Re-used field sets ───────────────────────────────────────────────────── */

const internalName = (what) =>
  symbol('internalName', 'Internal name', `Only shown in Contentful, to find this ${what}. E.g. "UAE e-invoicing – pain points".`, {
    required: true,
  })

const blockTitle = (help = 'Section heading shown on the page. Keep it under ~70 characters.') =>
  symbol('title', 'Title', help)

const ctaFields = (prefix, label) => [
  symbol(`${prefix}CtaLabel`, `${label} button label`, `Button text, e.g. "Book a free assessment". Leave empty to hide the ${label.toLowerCase()} button.`),
  symbol(
    `${prefix}CtaAction`,
    `${label} button action`,
    'form = scroll to the lead form · meeting = open the booking calendar · whatsapp = WhatsApp the regional office · call = phone the regional office · url = go to the link below.',
    { in: CTA_ACTIONS, defaultValue: prefix === 'primary' ? 'form' : undefined }
  ),
  symbol(`${prefix}CtaUrl`, `${label} button link`, 'Only used when the action is "url". A site path (/contact) or a full https:// link.', {
    validations: [{ regexp: { pattern: '^(/[^/].*|/|https://.+)$' }, message: 'Use a site path starting with / or an https:// link.' }],
  }),
]

/* ─── Content types ────────────────────────────────────────────────────────── */

const ct = (id, name, description, displayField, fieldDefs) => ({
  id,
  name,
  description,
  displayField,
  fields: fieldDefs.map((f) => f.field),
  controls: fieldDefs.map((f) => f.control),
})

export const CONTENT_TYPES = [
  /* Shared building blocks first, so the page's link validations resolve. */
  ct('seoMeta', 'SEO settings', 'Search-engine title, description and indexing for one campaign page.', 'title', [
    symbol('title', 'SEO title', 'Browser tab and Google title. Max 60 characters. Lead with the search phrase, e.g. "Dynamics 365 Business Central Partner in UAE".', {
      required: true,
      validations: [{ size: { max: 60 } }],
    }),
    symbol('description', 'Meta description', 'Google snippet. Max 160 characters. Say what the visitor gets and the next step.', {
      validations: [{ size: { max: 160 } }],
    }),
    bool('noindex', 'Hide from search engines (noindex)', 'Keep ON for paid-ads pages (the default) so they do not compete with the main site in Google. Turn OFF only for pages meant to rank organically.', {
      defaultValue: true,
      trueLabel: 'Hidden (noindex)',
      falseLabel: 'Indexable',
    }),
    symbol('canonical', 'Canonical URL (optional)', 'Leave empty. Only set when this page duplicates another page, e.g. /solutions/business-central.', {
      validations: [{ regexp: { pattern: '^(/[^/].*|https://.+)$' }, message: 'Use a site path starting with / or an https:// link.' }],
    }),
    imageLink('ogImage', 'Social share image (optional)', 'Shown when the link is shared on LinkedIn/WhatsApp. 1200×630 px JPG or PNG. Falls back to the hero image.'),
  ]),

  ct('heroBlock', 'Hero', 'Top of a campaign page: headline, promise and call to action (and the lead form beside it).', 'internalName', [
    internalName('hero'),
    symbol('eyebrow', 'Eyebrow', 'Small label above the headline, e.g. "UAE e-invoicing 2027".'),
    symbol('headline', 'Headline', 'The main promise, matching the ad the visitor clicked. Under ~70 characters.', { required: true }),
    text('subheadline', 'Subheadline', 'One or two sentences: who it is for and what they get.'),
    list('bullets', 'Bullet points', 'Up to 5 short benefit lines. Type one line and press Enter for the next.', { max: 5 }),
    ...ctaFields('primary', 'Primary'),
    ...ctaFields('secondary', 'Secondary'),
    symbol('trustLine', 'Trust line', `Small reassurance under the buttons, e.g. "Microsoft partner since 2010 · 200+ implementations". Use only confirmed facts.`),
    bool('showForm', 'Show lead form in the hero', 'ON = the form sits beside the headline (best for paid traffic). OFF = the form appears further down the page.', {
      defaultValue: true,
      trueLabel: 'Form in hero',
      falseLabel: 'Form lower down',
    }),
    imageLink('image', 'Image (optional)', 'Only shown when the form is not in the hero. Landscape, at least 1200 px wide. Add a description in the asset for accessibility.'),
  ]),

  ct('formConfig', 'Lead form', 'A lead form definition sent to HubSpot. One shared form can serve many pages.', 'internalName', [
    internalName('form'),
    symbol('title', 'Form heading', 'E.g. "Book your free readiness assessment".'),
    text('subtitle', 'Form subheading', 'One line on what happens next, e.g. "A consultant replies within one working day."'),
    json(
      'fields',
      'Fields (JSON)',
      'List of fields: [{"name":"email","label":"Work email","type":"email","required":true,"width":"half"}]. name = HubSpot property (firstname, lastname, email, phone, company, country, product_interest, current_erp, implementation_timeline, message). type: text, email, tel, select, textarea, checkbox, hidden. select needs "options": ["A","B"] or [{"label":"A","value":"a"}]. Leave empty for the standard enquiry fields.'
    ),
    symbol('submitLabel', 'Submit button label', 'E.g. "Request my assessment". Default: "Request a callback".'),
    text('consentText', 'Consent note (optional)', 'Extra note shown above the button. The standard privacy statement is always shown.'),
    symbol('marketingOptInLabel', 'Marketing opt-in label (optional)', 'Checkbox text for marketing emails. Leave empty to use the standard wording.'),
    symbol('thankYouRoute', 'Thank-you page (optional)', 'Site path to send people to after submitting. Leave empty for the standard thank-you page (recommended: it fires the conversion tags).', {
      validations: [{ regexp: { pattern: '^/[a-z0-9/_?=&-]*$' }, message: 'Use a site path starting with /' }],
    }),
    number('leadValue', 'Lead value (USD, optional)', 'Estimated value of one lead for ad bidding, e.g. 150. Leave empty for the site default.', {
      validations: [{ range: { min: 0, max: 100000 } }],
    }),
    symbol('meetingsUrl', 'Booking link (optional)', 'HubSpot Meetings link used by "meeting" buttons. Leave empty for the site default.', {
      validations: [{ regexp: { pattern: '^https://.+' }, message: 'Use an https:// link.' }],
    }),
    symbol('hubspotFormGuid', 'HubSpot form GUID (optional)', 'Leave empty to use the default campaign form. Only set when this campaign has its own HubSpot form (HubSpot > Forms > Embed code > formId).', {
      validations: [{ regexp: { pattern: '^[0-9a-fA-F-]{36}$' }, message: 'A HubSpot form GUID looks like 1a2b3c4d-1111-2222-3333-444455556666.' }],
    }),
  ]),

  ct('leadMagnet', 'Lead magnet (download)', 'A gated download (guide, checklist, template). The file itself is delivered by the website after the form is submitted.', 'title', [
    symbol('assetId', 'Download file', 'Which file the visitor receives. New files are added by a developer (data/content.ts + private/downloads), then appear here.', {
      required: true,
      in: LEAD_MAGNET_IDS,
    }),
    symbol('title', 'Title', 'E.g. "Dynamics 365 Implementation Cost Guide".', { required: true }),
    text('description', 'Description', 'One or two sentences on what is inside.'),
    imageLink('coverImage', 'Cover image (optional)', 'Portrait cover, about 480×640 px.'),
  ]),

  ct('faqItem', 'FAQ', 'One question and answer. Re-use across pages.', 'question', [
    symbol('question', 'Question', 'Phrase it the way buyers ask, e.g. "How long does a Business Central implementation take?"', { required: true }),
    text('answer', 'Answer', 'Plain text, 2–4 sentences. No unverifiable claims.', { required: true }),
  ]),

  /* ─── Section blocks ─── */

  ct('painPointsBlock', 'Block: Pain points', 'The problems the visitor recognises. Use near the top.', 'internalName', [
    internalName('block'),
    symbol('eyebrow', 'Eyebrow', 'Small label above the title (optional).'),
    blockTitle(),
    text('intro', 'Intro', 'One or two sentences (optional).'),
    list('items', 'Pain points', 'One per line as "Title | Description", e.g. "Manual VAT returns | Finance spends days reconciling spreadsheets." Max 6 items, 256 characters each.', { max: 6 }),
  ]),

  ct('statsBlock', 'Block: Stats', 'A row of headline numbers. Use only confirmed company figures.', 'internalName', [
    internalName('block'),
    blockTitle('Optional heading.'),
    list('items', 'Stats', 'One per line as "Value | Label", e.g. "200+ | Dynamics implementations". Use only figures from the approved company facts. Max 4.', { max: 4 }),
    symbol('footnote', 'Footnote', 'Optional small print, e.g. "Figures as of 2024."'),
  ]),

  ct('processBlock', 'Block: Process steps', 'How the engagement works, step by step.', 'internalName', [
    internalName('block'),
    symbol('eyebrow', 'Eyebrow', 'Small label above the title (optional).'),
    blockTitle(),
    text('intro', 'Intro', 'Optional.'),
    list('steps', 'Steps', 'One per line as "Step title | What happens", e.g. "Assess | We review your current system and compliance gaps." 3–6 steps.', { max: 6 }),
  ]),

  ct('proofBlock', 'Block: Proof (badges and logos)', 'Credentials and client logos.', 'internalName', [
    internalName('block'),
    blockTitle(),
    text('intro', 'Intro', 'Optional.'),
    list('badges', 'Badges', 'Short confirmed credentials, one per line, e.g. "Microsoft Cloud Solution Provider (CSP)". Do NOT claim "Solutions Partner" until confirmed.', { max: 6 }),
    imageLinks('logos', 'Client logos', 'Up to 12 logos (SVG or PNG on transparent background). Only clients who agreed to be shown.', { max: 12 }),
    symbol('footnote', 'Footnote', 'Optional small print.'),
  ]),

  ct('caseStudyRefsBlock', 'Block: Case studies', 'Cards linking to case studies already on the website.', 'internalName', [
    internalName('block'),
    blockTitle('Default: "Recent client outcomes".'),
    text('intro', 'Intro', 'Optional.'),
    list('caseStudySlugs', 'Case studies', 'Tick up to 3 case studies (they live on the website, not in Contentful).', {
      in: CASE_STUDY_SLUGS.length ? CASE_STUDY_SLUGS : undefined,
      max: 3,
    }),
  ]),

  ct('testimonialBlock', 'Block: Testimonial', 'Client quotes: pick from the website, or type one quote.', 'internalName', [
    internalName('block'),
    blockTitle(),
    list('testimonialIds', 'Website testimonials', 'Tick up to 3 approved testimonials from the website. Leave empty to use the quote below.', {
      in: TESTIMONIAL_IDS.length ? TESTIMONIAL_IDS : undefined,
      max: 3,
    }),
    text('quote', 'Quote (if not using the website ones)', 'Exact approved wording only, with the client\'s written permission.'),
    symbol('author', 'Quote author', 'Full name.'),
    symbol('role', 'Author role', 'E.g. "Finance Director".'),
    symbol('company', 'Author company', 'Company name.'),
  ]),

  ct('comparisonTableBlock', 'Block: Comparison table', 'Side-by-side comparison, e.g. Tally vs Business Central.', 'internalName', [
    internalName('block'),
    blockTitle(),
    text('intro', 'Intro', 'Optional.'),
    list('columns', 'Column headings', 'One per line. The first heading labels the row-name column, e.g. "Capability", then "Tally", then "Business Central". The last column is highlighted.', { max: 5 }),
    list('rows', 'Rows', 'One row per line, cells separated by "|", e.g. "Multi-company | Separate files | Built in". Use "yes"/"no" for tick/cross. Max 15 rows.', { max: 15 }),
    symbol('footnote', 'Footnote', 'Optional small print.'),
  ]),

  ct('pricingPackagesBlock', 'Block: Packages', 'Fixed-scope packages with optional "from" prices.', 'internalName', [
    internalName('block'),
    blockTitle(),
    text('intro', 'Intro', 'Optional.'),
    json(
      'packages',
      'Packages (JSON)',
      'List of packages: [{"name":"Readiness assessment","summary":"2-week fixed scope","priceFrom":{"USD":2500,"AED":9000},"priceNote":"excl. VAT","features":["Gap analysis","Roadmap"],"highlighted":true,"ctaLabel":"Book now"}]. Currencies: USD, AED, SAR, INR — the page shows the visitor market\'s currency, else USD. Omit priceFrom to show "Ask for a quote".'
    ),
    symbol('footnote', 'Footnote', 'E.g. "Prices exclude VAT/GST and Microsoft licences."'),
  ]),

  ct('richTextBlock', 'Block: Rich text', 'Free-form text with headings, lists and links.', 'internalName', [
    internalName('block'),
    blockTitle('Optional heading.'),
    richText('content', 'Content', 'Headings, lists, quotes, tables and links. Keep it short: landing pages convert better with less text.'),
  ]),

  ct('videoBlock', 'Block: Video', 'A YouTube video (loads only when clicked).', 'internalName', [
    internalName('block'),
    blockTitle(),
    symbol('youtubeId', 'YouTube video ID', 'The 11 characters after "v=" in the YouTube link, e.g. dQw4w9WgXcQ.', {
      required: true,
      validations: [{ regexp: { pattern: '^[A-Za-z0-9_-]{11}$' }, message: 'Paste only the 11-character video ID.' }],
    }),
    symbol('caption', 'Caption', 'Optional.'),
  ]),

  ct('ctaBannerBlock', 'Block: CTA banner', 'A bold call-to-action band. Use mid-page and near the end.', 'internalName', [
    internalName('block'),
    blockTitle('The ask, e.g. "Get your free e-invoicing readiness assessment".'),
    text('intro', 'Intro', 'One sentence (optional).'),
    ...ctaFields('primary', 'Primary'),
    ...ctaFields('secondary', 'Secondary'),
  ]),

  ct('leadMagnetBlock', 'Block: Lead magnet', 'Promotes a gated download; the button scrolls to the form.', 'internalName', [
    internalName('block'),
    blockTitle('Defaults to the download\'s title.'),
    text('intro', 'Intro', 'Defaults to the download\'s description.'),
    symbol('ctaLabel', 'Button label', 'Default: "Get the free guide".'),
    entryLink('leadMagnet', 'Download', 'Pick the lead magnet. Also set it as the page\'s "Offer" so the form delivers the file.', ['leadMagnet']),
  ]),

  ct('faqBlock', 'Block: FAQ', 'A group of questions and answers (also added to Google FAQ markup).', 'internalName', [
    internalName('block'),
    blockTitle('Default: "Frequently asked questions".'),
    entryLinks('questions', 'Questions', 'Add up to 12 FAQ entries.', ['faqItem'], { max: 12 }),
  ]),

  ct('regionalContactBlock', 'Block: Regional contact', 'Office address, phone and WhatsApp for the page\'s market.', 'internalName', [
    internalName('block'),
    blockTitle('E.g. "Talk to our Dubai team".'),
    text('intro', 'Intro', 'Optional.'),
    symbol('office', 'Office', 'auto = chosen from the page\'s market (India-only pages show Bengaluru, everything else Dubai) · uae · india · both.', {
      in: OFFICES,
      defaultValue: 'auto',
    }),
    symbol('whatsappText', 'WhatsApp message', 'Pre-filled WhatsApp text. The campaign ID is added automatically.'),
  ]),

  /* ─── Page type last (links to everything above) ─── */

  ct('campaignPage', 'Campaign page', 'A campaign landing page at aplicatech.com/lp/<slug>. Publishing rebuilds the website (live in about 2–4 minutes).', 'internalName', [
    symbol('internalName', 'Internal name', 'Only shown in Contentful, e.g. "UAE e-invoicing 2027 – Google Search".', { required: true }),
    symbol('pageType', 'Page type', 'What kind of campaign page this is. Reported to analytics as lp_type.', {
      required: true,
      in: PAGE_TYPES,
      defaultValue: 'Landing page',
    }),
    symbol('status', 'Status', 'draft = not public · live = public at /lp/<slug> · paused / expired = not public (visitors go to "Redirect to" if set, else 404). Changes take effect after Publish.', {
      required: true,
      in: STATUSES,
      defaultValue: 'draft',
    }),
    symbol('slug', 'URL slug', 'Page address: aplicatech.com/lp/<slug>. Lowercase letters, numbers and hyphens, e.g. "business-central-partner-uae". Do not change after ads go live.', {
      required: true,
      widget: 'slugEditor',
      validations: [
        { unique: true },
        { regexp: { pattern: '^[a-z0-9-]+$' }, message: 'Lowercase letters, numbers and hyphens only.' },
        { size: { max: 100 } },
      ],
    }),
    symbol('campaignId', 'Campaign ID (= utm_campaign)', 'Lowercase with underscores, e.g. "ae_bc_partner". Must equal utm_campaign in every ad link and be registered in marketing/campaign-registry.csv. Max 40 characters.', {
      required: true,
      validations: [
        { unique: true },
        { regexp: { pattern: '^[a-z0-9_]+$' }, message: 'Lowercase letters, numbers and underscores only.' },
        { size: { max: 40 } },
      ],
    }),
    list('market', 'Market', 'Target market(s). Sets the office, phone, WhatsApp and currency shown. India only = Bengaluru office and INR; anything with a GCC country = Dubai office.', {
      in: MARKETS,
      validations: [{ size: { min: 1 } }],
      required: true,
    }),
    symbol('product', 'Product', 'Main product/theme (analytics dimension).', { in: PRODUCTS }),
    symbol('audience', 'Audience', 'Company size this page targets (optional).', { in: AUDIENCES }),
    entryLink('hero', 'Hero', 'Headline, promise, buttons. Required.', ['heroBlock'], { required: true }),
    entryLinks('sections', 'Sections', 'Page blocks in order, top to bottom. Aim for 3–5 blocks: e.g. Pain points → Process → Proof/Case studies → CTA banner. Fewer, sharper sections convert better.', BLOCK_TYPES, { max: 20 }),
    entryLink('form', 'Lead form', 'Usually the shared "D365 enquiry form". Without a form, "form" buttons open the booking link instead.', ['formConfig']),
    entryLink('offer', 'Offer (download)', 'Optional gated download delivered after the form is submitted.', ['leadMagnet']),
    entryLinks('faq', 'FAQs', 'Questions shown at the bottom of the page (and in Google FAQ markup). 3–6 is ideal.', ['faqItem'], { max: 20 }),
    entryLink('seo', 'SEO settings', 'Title, description and noindex. Paid-ads pages stay hidden from search (noindex ON).', ['seoMeta']),
    bool('stickyCta', 'Sticky mobile CTA bar', 'Shows a call / WhatsApp / form bar at the bottom of mobile screens.', {
      defaultValue: true,
      trueLabel: 'Show',
      falseLabel: 'Hide',
    }),
    date('startDate', 'Start date (optional)', 'Page is public from this date (UTC). Takes effect at the next site build (publishing, or the daily scheduled build).'),
    date('endDate', 'End date (optional)', 'Page stops being public after this date (UTC); visitors go to "Redirect to" if set. Takes effect at the next site build.'),
    symbol('redirectTo', 'Redirect to (when paused/expired)', 'Where visitors go when the page is paused, expired or past its end date, e.g. /solutions/business-central.', {
      validations: [{ regexp: { pattern: '^(/[^/].*|/|https://.+)$' }, message: 'Use a site path starting with / or an https:// link.' }],
    }),
    entryLink('variantOf', 'A/B variant of', 'Only for A/B test variants: pick the original page. Variants are always hidden from search and point their canonical at the original.', ['campaignPage']),
    symbol('variantKey', 'Variant key', 'A/B variant name sent to analytics as variant_id, e.g. "A", "B", "short_form". Default "A".', {
      validations: [{ regexp: { pattern: '^[A-Za-z0-9_-]{1,20}$' }, message: 'Letters, numbers, - and _ only (max 20).' }],
    }),
    symbol('hubspotCampaignId', 'HubSpot campaign ID (optional)', 'The HubSpot campaign GUID, if you want it in analytics. Optional.'),
  ]),
]
