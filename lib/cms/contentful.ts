import {
  fetchGraphQL,
  isContentfulConfigured,
  isContentfulPreviewConfigured,
} from '@/lib/contentful/client'
import { CAMPAIGN_PAGE_BY_SLUG, CAMPAIGN_PAGE_LIST } from '@/lib/contentful/queries'
import type {
  CampaignPageBySlugResponse,
  CampaignPageListResponse,
  CfAsset,
  CfCampaignPage,
  CfFaqItem,
  CfFormConfig,
  CfHeroBlock,
  CfLeadMagnet,
  CfSection,
} from '@/lib/contentful/types'
import {
  CAMPAIGN_MARKETS,
  CAMPAIGN_PAGE_TYPES,
  CAMPAIGN_PRODUCTS,
  type CampaignAudience,
  type CampaignMarket,
  type CampaignPage,
  type CampaignPageSummary,
  type CampaignPageType,
  type CampaignRoute,
  type CampaignProduct,
  type CampaignStatus,
  type CmsAdapter,
  type CmsCta,
  type CmsFaq,
  type CmsFormConfig,
  type CmsFormField,
  type CmsHero,
  type CmsImage,
  type CmsLeadMagnet,
  type CmsSection,
  type CtaAction,
  type FormFieldType,
  type PricingPackage,
  type RichTextNode,
} from './types'
import { DEFAULT_FORM_FIELDS } from './defaults'
import { isWithinSchedule } from './schedule'

/* ─── Small parsers ────────────────────────────────────────────────────────── */

const str = (v: unknown): string | undefined =>
  typeof v === 'string' && v.trim() ? v.trim() : undefined

const strList = (v: unknown): string[] =>
  Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? x.trim() : '')).filter(Boolean) : []

/** "Title | Description" → { title, description } (description optional). */
function splitPair(line: string): { title: string; description?: string } {
  const i = line.indexOf('|')
  if (i === -1) return { title: line.trim() }
  return { title: line.slice(0, i).trim(), description: line.slice(i + 1).trim() || undefined }
}

function image(a: CfAsset | null | undefined, fallbackAlt = ''): CmsImage | undefined {
  if (!a?.url) return undefined
  if (a.contentType && !a.contentType.startsWith('image/')) return undefined
  return {
    url: a.url.startsWith('//') ? `https:${a.url}` : a.url,
    alt: a.description || a.title || fallbackAlt,
    width: a.width ?? undefined,
    height: a.height ?? undefined,
  }
}

const CTA_ACTIONS: CtaAction[] = ['form', 'meeting', 'whatsapp', 'call', 'url']

function cta(label: unknown, action: unknown, url: unknown): CmsCta | undefined {
  const l = str(label)
  if (!l) return undefined
  const a = CTA_ACTIONS.includes(action as CtaAction) ? (action as CtaAction) : 'form'
  const u = str(url)
  if (a === 'url' && !u) return undefined
  return { label: l, action: a, url: u }
}

function faqs(items: (CfFaqItem | null | undefined)[] | undefined): CmsFaq[] {
  return (items ?? [])
    .map((f) => ({ question: str(f?.question) ?? '', answer: str(f?.answer) ?? '' }))
    .filter((f) => f.question && f.answer)
}

function leadMagnet(lm: CfLeadMagnet | null | undefined): CmsLeadMagnet | undefined {
  const assetId = str(lm?.assetId)
  const title = str(lm?.title)
  if (!lm || !assetId || !title) return undefined
  return { assetId, title, description: str(lm.description), coverImage: image(lm.coverImage, title) }
}

/* ─── Form config ──────────────────────────────────────────────────────────── */

const FIELD_TYPES: FormFieldType[] = ['text', 'email', 'tel', 'select', 'textarea', 'checkbox', 'hidden']

function formFields(raw: unknown): CmsFormField[] {
  const list: unknown[] = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray((raw as { fields?: unknown }).fields)
      ? ((raw as { fields: unknown[] }).fields)
      : []

  const seen = new Set<string>()
  const out: CmsFormField[] = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const f = item as Record<string, unknown>
    const name = str(f.name)
    if (!name || !/^[a-zA-Z0-9_]+$/.test(name) || seen.has(name) || name === 'hp') continue
    const type = FIELD_TYPES.includes(f.type as FormFieldType) ? (f.type as FormFieldType) : 'text'
    const options = Array.isArray(f.options)
      ? f.options
          .map((o) =>
            typeof o === 'string'
              ? { label: o, value: o }
              : o && typeof o === 'object'
                ? { label: String((o as Record<string, unknown>).label ?? (o as Record<string, unknown>).value ?? ''), value: String((o as Record<string, unknown>).value ?? (o as Record<string, unknown>).label ?? '') }
                : null
          )
          .filter((o): o is { label: string; value: string } => Boolean(o && o.value))
      : undefined
    if (type === 'select' && !options?.length) continue
    seen.add(name)
    out.push({
      name,
      label: str(f.label) ?? name,
      type,
      required: f.required === true,
      width: f.width === 'half' ? 'half' : 'full',
      placeholder: str(f.placeholder),
      options,
      defaultValue: f.defaultValue != null ? String(f.defaultValue) : undefined,
      autoComplete: str(f.autoComplete) ?? str(f.autocomplete),
    })
  }
  // A form without an email field cannot create a HubSpot contact.
  if (out.length && !out.some((f) => f.name === 'email')) {
    out.splice(1, 0, DEFAULT_FORM_FIELDS.find((f) => f.name === 'email')!)
  }
  return out
}

function formConfig(f: CfFormConfig | null | undefined): CmsFormConfig | undefined {
  if (!f) return undefined
  const fields = formFields(f.fields)
  const thankYou = str(f.thankYouRoute)
  return {
    hubspotFormGuid: str(f.hubspotFormGuid),
    title: str(f.title),
    subtitle: str(f.subtitle),
    fields: fields.length ? fields : DEFAULT_FORM_FIELDS,
    submitLabel: str(f.submitLabel) ?? 'Request a callback',
    consentText: str(f.consentText),
    marketingOptInLabel: str(f.marketingOptInLabel),
    // Only same-origin paths are honoured (no protocol-relative or absolute URLs).
    thankYouRoute: thankYou && thankYou.startsWith('/') && !thankYou.startsWith('//') ? thankYou : undefined,
    leadValue: typeof f.leadValue === 'number' ? f.leadValue : undefined,
    meetingsUrl: str(f.meetingsUrl),
  }
}

/* ─── Hero + sections ──────────────────────────────────────────────────────── */

function hero(h: CfHeroBlock | null | undefined, fallbackHeadline: string): CmsHero {
  return {
    eyebrow: str(h?.eyebrow),
    headline: str(h?.headline) ?? fallbackHeadline,
    subheadline: str(h?.subheadline),
    bullets: strList(h?.bullets),
    primaryCta: cta(h?.primaryCtaLabel, h?.primaryCtaAction, h?.primaryCtaUrl),
    secondaryCta: cta(h?.secondaryCtaLabel, h?.secondaryCtaAction, h?.secondaryCtaUrl),
    trustLine: str(h?.trustLine),
    showForm: h?.showForm !== false,
    image: image(h?.image, str(h?.headline) ?? ''),
  }
}

function pricingPackages(raw: unknown): PricingPackage[] {
  const list: unknown[] = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray((raw as { packages?: unknown }).packages)
      ? (raw as { packages: unknown[] }).packages
      : []
  const out: PricingPackage[] = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const p = item as Record<string, unknown>
    const name = str(p.name)
    if (!name) continue
    let priceFrom: PricingPackage['priceFrom']
    if (p.priceFrom && typeof p.priceFrom === 'object') {
      priceFrom = {}
      for (const cur of ['USD', 'AED', 'SAR', 'INR'] as const) {
        const v = (p.priceFrom as Record<string, unknown>)[cur]
        if (typeof v === 'number' && v > 0) priceFrom[cur] = v
      }
    }
    out.push({
      name,
      summary: str(p.summary),
      priceFrom,
      priceNote: str(p.priceNote),
      features: strList(p.features),
      highlighted: p.highlighted === true,
      ctaLabel: str(p.ctaLabel),
    })
  }
  return out
}

function richText(raw: unknown): RichTextNode | null {
  if (raw && typeof raw === 'object' && typeof (raw as RichTextNode).nodeType === 'string') {
    return raw as RichTextNode
  }
  return null
}

function section(s: CfSection): CmsSection | null {
  const base = { id: s.sys.id, title: str(s.title) }
  switch (s.__typename) {
    case 'PainPointsBlock': {
      const items = strList(s.items).map(splitPair)
      return items.length ? { ...base, type: 'painPoints', eyebrow: str(s.eyebrow), intro: str(s.intro), items } : null
    }
    case 'StatsBlock': {
      const items = strList(s.items)
        .map(splitPair)
        .map((p) => ({ value: p.title, label: p.description ?? '' }))
        .filter((x) => x.value && x.label)
      return items.length ? { ...base, type: 'stats', items, footnote: str(s.footnote) } : null
    }
    case 'ProcessBlock': {
      const steps = strList(s.steps).map(splitPair)
      return steps.length ? { ...base, type: 'process', eyebrow: str(s.eyebrow), intro: str(s.intro), steps } : null
    }
    case 'ProofBlock': {
      const logos = (s.logosCollection?.items ?? []).map((a) => image(a)).filter((x): x is CmsImage => Boolean(x))
      const badges = strList(s.badges)
      return badges.length || logos.length
        ? { ...base, type: 'proof', intro: str(s.intro), badges, logos, footnote: str(s.footnote) }
        : null
    }
    case 'CaseStudyRefsBlock': {
      const slugs = strList(s.caseStudySlugs)
      return slugs.length ? { ...base, type: 'caseStudyRefs', intro: str(s.intro), slugs } : null
    }
    case 'TestimonialBlock': {
      const quote = str(s.quote)
      const author = str(s.author)
      const inline = quote && author ? { quote, author, role: str(s.role), company: str(s.company) } : undefined
      const testimonialIds = strList(s.testimonialIds)
      return testimonialIds.length || inline ? { ...base, type: 'testimonial', testimonialIds, inline } : null
    }
    case 'ComparisonTableBlock': {
      const columns = strList(s.columns)
      const rows = strList(s.rows).map((r) => {
        const parts = r.split('|').map((x) => x.trim())
        return { label: parts[0] ?? '', cells: parts.slice(1) }
      })
      return rows.length
        ? { ...base, type: 'comparisonTable', intro: str(s.intro), columns, rows, footnote: str(s.footnote) }
        : null
    }
    case 'PricingPackagesBlock': {
      const packages = pricingPackages(s.packages)
      return packages.length
        ? { ...base, type: 'pricingPackages', intro: str(s.intro), packages, footnote: str(s.footnote) }
        : null
    }
    case 'RichTextBlock':
      return { ...base, type: 'richText', document: richText(s.content?.json) }
    case 'VideoBlock': {
      const id = str(s.youtubeId)
      return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? { ...base, type: 'video', youtubeId: id, caption: str(s.caption) } : null
    }
    case 'CtaBannerBlock':
      return {
        ...base,
        type: 'ctaBanner',
        intro: str(s.intro),
        primaryCta: cta(s.primaryCtaLabel, s.primaryCtaAction, s.primaryCtaUrl),
        secondaryCta: cta(s.secondaryCtaLabel, s.secondaryCtaAction, s.secondaryCtaUrl),
      }
    case 'LeadMagnetBlock':
      return { ...base, type: 'leadMagnet', intro: str(s.intro), ctaLabel: str(s.ctaLabel), leadMagnet: leadMagnet(s.leadMagnet) }
    case 'FaqBlock': {
      const items = faqs(s.questionsCollection?.items ?? undefined)
      return items.length ? { ...base, type: 'faq', items } : null
    }
    case 'RegionalContactBlock': {
      const o = s.office
      const office = o === 'uae' || o === 'india' || o === 'both' ? o : 'auto'
      return { ...base, type: 'regionalContact', intro: str(s.intro), office, whatsappText: str(s.whatsappText) }
    }
    default:
      return null
  }
}

/* ─── Page ─────────────────────────────────────────────────────────────────── */

const STATUSES: CampaignStatus[] = ['draft', 'live', 'paused', 'expired']

function page(p: CfCampaignPage, preview: boolean): CampaignPage | null {
  const slug = str(p.slug)
  const campaignId = str(p.campaignId)
  if (!slug || !campaignId) return null

  const internalName = str(p.internalName) ?? slug
  const h = hero(p.hero, internalName)
  const sections = (p.sectionsCollection?.items ?? [])
    .filter((s): s is CfSection => Boolean(s && '__typename' in s))
    .map(section)
    .filter((s): s is CmsSection => s !== null)

  const markets = strList(p.market).filter((m): m is CampaignMarket =>
    (CAMPAIGN_MARKETS as readonly string[]).includes(m)
  )
  const product = (CAMPAIGN_PRODUCTS as readonly string[]).includes(p.product ?? '')
    ? (p.product as CampaignProduct)
    : undefined
  const audience = ['SMB', 'Mid-market', 'Enterprise'].includes(p.audience ?? '')
    ? (p.audience as CampaignAudience)
    : undefined

  const pageType: CampaignPageType =
    p.pageType && p.pageType in CAMPAIGN_PAGE_TYPES ? (p.pageType as CampaignPageType) : 'Landing page'

  const variantOfSlug = str(p.variantOf?.slug)
  const variantOfId = str(p.variantOf?.campaignId)

  return {
    id: p.sys.id,
    internalName,
    slug,
    campaignId,
    status: STATUSES.includes(p.status as CampaignStatus) ? (p.status as CampaignStatus) : 'draft',
    pageType,
    markets,
    product,
    audience,
    seo: {
      title: str(p.seo?.title) ?? h.headline,
      description: str(p.seo?.description) ?? h.subheadline ?? '',
      // noindex unless an editor explicitly switched it off; variants are always noindex.
      noindex: p.seo?.noindex !== false || Boolean(variantOfSlug),
      canonical: str(p.seo?.canonical),
      ogImage: image(p.seo?.ogImage) ?? h.image,
    },
    hero: h,
    sections,
    form: formConfig(p.form),
    offer: leadMagnet(p.offer),
    faq: faqs(p.faqCollection?.items ?? undefined),
    variantOf: variantOfSlug && variantOfId ? { slug: variantOfSlug, campaignId: variantOfId } : undefined,
    variantKey: str(p.variantKey) ?? 'A',
    stickyCta: p.stickyCta !== false,
    startDate: str(p.startDate),
    endDate: str(p.endDate),
    redirectTo: str(p.redirectTo),
    hubspotCampaignId: str(p.hubspotCampaignId),
    updatedAt: p.sys.publishedAt ?? (preview ? new Date().toISOString() : new Date(0).toISOString()),
  }
}

/* ─── Adapter ──────────────────────────────────────────────────────────────── */

type ListItem = NonNullable<NonNullable<CampaignPageListResponse['campaignPageCollection']>['items'][number]>

/** All published live/paused/expired pages (paged; throws on API errors). */
async function fetchPublishedList(): Promise<ListItem[]> {
  const out: ListItem[] = []
  for (let skip = 0; skip < 1000; skip += 200) {
    const data = await fetchGraphQL<CampaignPageListResponse>(CAMPAIGN_PAGE_LIST, { skip })
    const col = data?.campaignPageCollection
    for (const item of col?.items ?? []) if (item) out.push(item)
    if (!col || skip + 200 >= col.total) break
  }
  return out
}

export const contentfulAdapter: CmsAdapter = {
  name: 'contentful',

  isConfigured(preview = false) {
    return preview ? isContentfulPreviewConfigured() : isContentfulConfigured()
  },

  async getCampaignPage(slug, { preview = false } = {}) {
    if (!this.isConfigured(preview)) return null
    if (!/^[a-z0-9-]{1,100}$/.test(slug)) return null
    const data = await fetchGraphQL<CampaignPageBySlugResponse>(CAMPAIGN_PAGE_BY_SLUG, { slug }, { preview })
    const item = data?.campaignPageCollection?.items?.[0]
    return item ? page(item, preview) : null
  },

  async listCampaignRoutes() {
    if (!this.isConfigured(false)) return []
    const out: CampaignRoute[] = []
    const seen = new Set<string>()
    for (const item of await fetchPublishedList()) {
      const slug = str(item.slug)
      const status = item.status as CampaignStatus
      if (!slug || !/^[a-z0-9-]{1,100}$/.test(slug) || seen.has(slug) || !STATUSES.includes(status)) continue
      seen.add(slug)
      out.push({ slug, status })
    }
    return out
  },

  async listCampaignPages() {
    if (!this.isConfigured(false)) return []
    try {
      const out: CampaignPageSummary[] = []
      const now = new Date()
      for (const item of await fetchPublishedList()) {
        const slug = str(item.slug)
        if (!slug || item.status !== 'live') continue
        if (!isWithinSchedule({ startDate: str(item.startDate), endDate: str(item.endDate) }, now)) continue
        out.push({
          slug,
          noindex: item.seo?.noindex !== false || Boolean(item.variantOf),
          updatedAt: item.sys.publishedAt ?? new Date().toISOString(),
        })
      }
      return out
    } catch (err) {
      console.error('[cms] listCampaignPages failed:', (err as Error).message)
      return []
    }
  },
}
