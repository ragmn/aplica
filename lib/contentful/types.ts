/**
 * Raw response shapes of the GraphQL queries in ./queries.ts.
 * Hand-written to match scripts/contentful/model.mjs (no codegen dependency).
 * Only lib/cms/contentful.ts should consume these; the app uses lib/cms/types.ts.
 */

export interface CfSys {
  id: string
  publishedAt?: string | null
  firstPublishedAt?: string | null
}

export interface CfAsset {
  url: string | null
  title?: string | null
  description?: string | null
  width?: number | null
  height?: number | null
  contentType?: string | null
}

export interface CfRichText {
  json: unknown
}

type Maybe<T> = T | null | undefined

export interface CfSeoMeta {
  title?: Maybe<string>
  description?: Maybe<string>
  noindex?: Maybe<boolean>
  canonical?: Maybe<string>
  ogImage?: Maybe<CfAsset>
}

export interface CfHeroBlock {
  sys: CfSys
  eyebrow?: Maybe<string>
  headline?: Maybe<string>
  subheadline?: Maybe<string>
  bullets?: Maybe<string[]>
  primaryCtaLabel?: Maybe<string>
  primaryCtaAction?: Maybe<string>
  primaryCtaUrl?: Maybe<string>
  secondaryCtaLabel?: Maybe<string>
  secondaryCtaAction?: Maybe<string>
  secondaryCtaUrl?: Maybe<string>
  trustLine?: Maybe<string>
  showForm?: Maybe<boolean>
  image?: Maybe<CfAsset>
}

export interface CfFaqItem {
  sys: CfSys
  question?: Maybe<string>
  answer?: Maybe<string>
}

export interface CfLeadMagnet {
  sys: CfSys
  assetId?: Maybe<string>
  title?: Maybe<string>
  description?: Maybe<string>
  coverImage?: Maybe<CfAsset>
}

export interface CfFormConfig {
  sys: CfSys
  hubspotFormGuid?: Maybe<string>
  title?: Maybe<string>
  subtitle?: Maybe<string>
  fields?: unknown
  submitLabel?: Maybe<string>
  consentText?: Maybe<string>
  marketingOptInLabel?: Maybe<string>
  thankYouRoute?: Maybe<string>
  leadValue?: Maybe<number>
  meetingsUrl?: Maybe<string>
}

interface CfBlockBase {
  sys: CfSys
  title?: Maybe<string>
}

export type CfSection =
  | (CfBlockBase & { __typename: 'PainPointsBlock'; eyebrow?: Maybe<string>; intro?: Maybe<string>; items?: Maybe<string[]> })
  | (CfBlockBase & { __typename: 'StatsBlock'; items?: Maybe<string[]>; footnote?: Maybe<string> })
  | (CfBlockBase & { __typename: 'ProcessBlock'; eyebrow?: Maybe<string>; intro?: Maybe<string>; steps?: Maybe<string[]> })
  | (CfBlockBase & {
      __typename: 'ProofBlock'
      intro?: Maybe<string>
      badges?: Maybe<string[]>
      footnote?: Maybe<string>
      logosCollection?: Maybe<{ items: Maybe<CfAsset>[] }>
    })
  | (CfBlockBase & { __typename: 'CaseStudyRefsBlock'; intro?: Maybe<string>; caseStudySlugs?: Maybe<string[]> })
  | (CfBlockBase & {
      __typename: 'TestimonialBlock'
      testimonialIds?: Maybe<string[]>
      quote?: Maybe<string>
      author?: Maybe<string>
      role?: Maybe<string>
      company?: Maybe<string>
    })
  | (CfBlockBase & { __typename: 'ComparisonTableBlock'; intro?: Maybe<string>; columns?: Maybe<string[]>; rows?: Maybe<string[]>; footnote?: Maybe<string> })
  | (CfBlockBase & { __typename: 'PricingPackagesBlock'; intro?: Maybe<string>; packages?: unknown; footnote?: Maybe<string> })
  | (CfBlockBase & { __typename: 'RichTextBlock'; content?: Maybe<CfRichText> })
  | (CfBlockBase & { __typename: 'VideoBlock'; youtubeId?: Maybe<string>; caption?: Maybe<string> })
  | (CfBlockBase & {
      __typename: 'CtaBannerBlock'
      intro?: Maybe<string>
      primaryCtaLabel?: Maybe<string>
      primaryCtaAction?: Maybe<string>
      primaryCtaUrl?: Maybe<string>
      secondaryCtaLabel?: Maybe<string>
      secondaryCtaAction?: Maybe<string>
      secondaryCtaUrl?: Maybe<string>
    })
  | (CfBlockBase & { __typename: 'LeadMagnetBlock'; intro?: Maybe<string>; ctaLabel?: Maybe<string>; leadMagnet?: Maybe<CfLeadMagnet> })
  | (CfBlockBase & { __typename: 'FaqBlock'; questionsCollection?: Maybe<{ items: Maybe<CfFaqItem>[] }> })
  | (CfBlockBase & { __typename: 'RegionalContactBlock'; intro?: Maybe<string>; office?: Maybe<string>; whatsappText?: Maybe<string> })

export interface CfCampaignPage {
  sys: CfSys
  internalName?: Maybe<string>
  pageType?: Maybe<string>
  slug?: Maybe<string>
  campaignId?: Maybe<string>
  status?: Maybe<string>
  market?: Maybe<string[]>
  product?: Maybe<string>
  audience?: Maybe<string>
  variantKey?: Maybe<string>
  stickyCta?: Maybe<boolean>
  startDate?: Maybe<string>
  endDate?: Maybe<string>
  redirectTo?: Maybe<string>
  hubspotCampaignId?: Maybe<string>
  seo?: Maybe<CfSeoMeta>
  hero?: Maybe<CfHeroBlock>
  form?: Maybe<CfFormConfig>
  offer?: Maybe<CfLeadMagnet>
  variantOf?: Maybe<{ slug?: Maybe<string>; campaignId?: Maybe<string> }>
  sectionsCollection?: Maybe<{ items: Maybe<CfSection | { __typename: string; sys: CfSys }>[] }>
  faqCollection?: Maybe<{ items: Maybe<CfFaqItem>[] }>
}

export interface CampaignPageBySlugResponse {
  campaignPageCollection: { items: Maybe<CfCampaignPage>[] } | null
}

export interface CampaignPageListItem {
  slug?: Maybe<string>
  status?: Maybe<string>
  startDate?: Maybe<string>
  endDate?: Maybe<string>
  redirectTo?: Maybe<string>
  sys: CfSys
  seo?: Maybe<{ noindex?: Maybe<boolean> }>
  variantOf?: Maybe<{ sys: CfSys }>
}

export interface CampaignPageListResponse {
  campaignPageCollection: { total: number; items: Maybe<CampaignPageListItem>[] } | null
}
