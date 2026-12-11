import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import {
  campaignAvailability,
  getCampaignPage,
  isPublishedCampaignSlug,
  listCampaignRoutes,
  type CampaignPage,
} from '@/lib/cms'
import { CAMPAIGN_PAGE_TYPES } from '@/lib/cms/types'
import { currencyForMarkets, isMultiRegion, marketParam, officeForMarkets } from '@/lib/cms/markets'
import { faqSchema } from '@/lib/schema'
import { whatsappLink } from '@/data/company'
import { JsonLd } from '@/components/common/JsonLd'
import { CampaignHeader } from '@/components/campaign/CampaignHeader'
import { CampaignHero } from '@/components/campaign/CampaignHero'
import { CampaignForm } from '@/components/campaign/CampaignForm'
import { SectionRenderer } from '@/components/campaign/SectionRenderer'
import { FaqBlock } from '@/components/campaign/blocks/FaqBlock'
import { StickyCtaBar } from '@/components/campaign/StickyCtaBar'
import { DraftBanner } from '@/components/campaign/DraftBanner'
import { CampaignAnalytics, LpDataLayerScript, type CampaignPageContextParams } from '@/components/campaign/CampaignAnalytics'
import { campaignServiceSchema } from '@/components/campaign/schema'
import {
  FORM_ANCHOR,
  campaignWhatsappText,
  cfImage,
  resolveMeetingsUrl,
  type CampaignContext,
} from '@/components/campaign/context'

/*
 * Static generation (SSG). Every published campaign page is prerendered at build
 * time; publishing in Contentful triggers a Netlify build hook, so each publish
 * produces a fresh deploy. There is no ISR: start/end dates take effect at the
 * next build (publish, or the daily scheduled build).
 *
 * dynamicParams stays true (the default) on purpose: Draft Mode must be able to
 * render entries that have never been published (not in generateStaticParams).
 * Public requests for unknown slugs are rejected by `isPublishedCampaignSlug`,
 * which reads the build-scoped, Data-Cached route list — no per-slug API call —
 * and the resulting 404 is cached like any other static render.
 */
export const dynamicParams = true

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  // Throws on Contentful errors so the build fails and Netlify keeps the last
  // good deploy. [] when Contentful is not configured (every /lp/* is then a 404).
  const routes = await listCampaignRoutes()
  return routes.map((r) => ({ slug: r.slug }))
}

async function load(slug: string): Promise<{ page: CampaignPage | null; preview: boolean }> {
  const { isEnabled: preview } = await draftMode()
  if (!preview && !(await isPublishedCampaignSlug(slug))) return { page: null, preview }
  const page = await getCampaignPage(slug, { preview })
  return { page, preview }
}

function absolute(urlOrPath: string, fallbackPath: string): string {
  if (urlOrPath.startsWith('/') && !urlOrPath.startsWith('//')) return urlOrPath
  try {
    const u = new URL(urlOrPath)
    return u.protocol === 'https:' ? u.toString() : fallbackPath
  } catch {
    return fallbackPath
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { page, preview } = await load(slug)
  if (!page) return { title: 'Page not found', robots: { index: false, follow: false } }

  const selfPath = `/lp/${page.slug}`
  // Variants point at their master; otherwise self, unless the editor set a canonical.
  const canonical = page.seo.canonical
    ? absolute(page.seo.canonical, selfPath)
    : page.variantOf
      ? `/lp/${page.variantOf.slug}`
      : selfPath
  const noindex = page.seo.noindex || preview
  const og = page.seo.ogImage

  return {
    title: { absolute: page.seo.title },
    description: page.seo.description || undefined,
    alternates: { canonical },
    robots: noindex
      ? { index: false, follow: true, googleBot: { index: false, follow: true } }
      : { index: true, follow: true },
    openGraph: {
      type: 'website',
      url: selfPath,
      title: page.seo.title,
      description: page.seo.description || undefined,
      ...(og
        ? { images: [{ url: cfImage(og.url, 1200), width: 1200, alt: og.alt || page.seo.title }] }
        : {}),
    },
  }
}

export default async function CampaignLandingPage({ params }: Props) {
  const { slug } = await params
  const { page, preview } = await load(slug)
  if (!page) notFound()

  const availability = campaignAvailability(page)
  if (!preview && !availability.available) {
    if (availability.redirectTo) redirect(availability.redirectTo)
    notFound()
  }

  const office = officeForMarkets(page.markets)
  const ctx: CampaignContext = {
    slug: page.slug,
    campaignId: page.campaignId,
    variantId: page.variantKey,
    markets: page.markets,
    product: page.product,
    office,
    multiRegion: isMultiRegion(page.markets),
    currency: currencyForMarkets(page.markets),
    meetingsUrl: resolveMeetingsUrl(page.form?.meetingsUrl),
    whatsappText: campaignWhatsappText(page.campaignId),
    hasForm: Boolean(page.form),
  }

  const analytics: CampaignPageContextParams = {
    page_type: 'lp',
    lp_type: CAMPAIGN_PAGE_TYPES[page.pageType],
    campaign_id: page.campaignId,
    variant_id: page.variantKey,
    market: marketParam(page.markets),
    product: page.product ? page.product.toLowerCase() : 'unknown',
    lp_slug: page.slug,
    ...(page.hubspotCampaignId ? { hubspot_campaign_id: page.hubspotCampaignId } : {}),
  }

  // FAQ JSON-LD covers page-level FAQs and any FAQ blocks (all visible on the page).
  const allFaqs = [
    ...page.faq,
    ...page.sections.flatMap((s) => (s.type === 'faq' ? s.items : [])),
  ]
  const jsonLd: Record<string, unknown>[] = [campaignServiceSchema(page)]
  if (allFaqs.length) jsonLd.push(faqSchema(allFaqs))

  const formLabel = page.hero.primaryCta?.action === 'form' ? page.hero.primaryCta.label : 'Get a call back'
  const formInHero = Boolean(page.form && page.hero.showForm)

  return (
    <>
      <LpDataLayerScript params={analytics} />
      <CampaignAnalytics params={analytics} />
      {preview && (
        <DraftBanner
          slug={page.slug}
          status={page.status}
          publicNote={
            availability.available
              ? undefined
              : availability.reason === 'not-live'
                ? 'The public sees a 404 until status is "live".'
                : availability.reason === 'not-started'
                  ? 'The public sees a 404 until the start date.'
                  : 'The end date has passed; the public is redirected or sees a 404.'
          }
        />
      )}

      <CampaignHeader office={office} whatsappText={ctx.whatsappText} hasForm={ctx.hasForm} ctaLabel={formLabel} />

      <main id="main" className={page.stickyCta ? 'pb-24 md:pb-0' : undefined}>
        <CampaignHero hero={page.hero} form={page.form} assetId={page.offer?.assetId} ctx={ctx} />

        <SectionRenderer sections={page.sections} ctx={ctx} />

        {page.form && !formInHero && (
          <section id={FORM_ANCHOR} data-section="form" className="section-alt py-14 md:py-20">
            <div className="container-xl">
              <div className="surface-card mx-auto max-w-2xl p-6 md:p-10">
                <h2 className="font-display text-display-sm font-extrabold text-slate-900">
                  {page.form.title ?? 'Talk to a Dynamics 365 consultant'}
                </h2>
                {page.form.subtitle && <p className="mt-2 text-slate-600">{page.form.subtitle}</p>}
                <CampaignForm
                  config={page.form}
                  campaignId={page.campaignId}
                  variantId={page.variantKey}
                  assetId={page.offer?.assetId}
                  location="section"
                  className="mt-6"
                />
              </div>
            </div>
          </section>
        )}

        {page.faq.length > 0 && <FaqBlock id="page-faq" items={page.faq} />}
      </main>

      {page.stickyCta && (
        <StickyCtaBar
          formLabel={formLabel}
          hasForm={ctx.hasForm}
          meetingsUrl={ctx.meetingsUrl}
          whatsappHref={whatsappLink(office, ctx.whatsappText)}
          telHref={`tel:${office.phoneE164}`}
        />
      )}

      <JsonLd data={jsonLd} />
    </>
  )
}
