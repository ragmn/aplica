/**
 * GraphQL queries for the Contentful content model defined in
 * scripts/contentful/model.mjs (applied with `node scripts/contentful/setup-model.mjs`).
 * Content type id → GraphQL type: campaignPage → CampaignPage, painPointsBlock →
 * PainPointsBlock, etc. Verified against the live space on 2026-12-11.
 *
 * Limits keep the query-complexity score far below Contentful's 11,000 cap:
 *   1 page x (20 sections x 12 nested faq/logo items) + 20 faq = ~300.
 * Queries are whitespace-minified by the client to stay under the 8 KB size cap.
 *
 * Naming rule for blocks: a field id must have the same GraphQL type in every block
 * that uses it (union fragments are merged). Text fields shared across blocks
 * (`title`, `intro`, `footnote`) are always Symbol/Text; rich text lives in
 * `content`, never in a shared name.
 */

const ASSET = 'url title description width height contentType'

const CTA_FIELDS = `
  primaryCtaLabel primaryCtaAction primaryCtaUrl
  secondaryCtaLabel secondaryCtaAction secondaryCtaUrl
`

export const CAMPAIGN_PAGE_BY_SLUG = /* GraphQL */ `
query CampaignPageBySlug($slug: String!, $preview: Boolean) {
  campaignPageCollection(where: { slug: $slug }, limit: 1, preview: $preview) {
    items {
      sys { id publishedAt firstPublishedAt }
      internalName pageType slug campaignId status market product audience
      variantKey stickyCta startDate endDate redirectTo hubspotCampaignId
      seo { title description noindex canonical ogImage { ${ASSET} } }
      hero {
        sys { id }
        eyebrow headline subheadline bullets trustLine showForm
        ${CTA_FIELDS}
        image { ${ASSET} }
      }
      form {
        sys { id }
        hubspotFormGuid title subtitle fields submitLabel consentText
        marketingOptInLabel thankYouRoute leadValue meetingsUrl
      }
      offer { sys { id } assetId title description coverImage { ${ASSET} } }
      variantOf { slug campaignId }
      faqCollection(limit: 20) { items { sys { id } question answer } }
      sectionsCollection(limit: 20) {
        items {
          __typename
          ... on Entry { sys { id } }
          ... on PainPointsBlock { title eyebrow intro items }
          ... on StatsBlock { title items footnote }
          ... on ProcessBlock { title eyebrow intro steps }
          ... on ProofBlock { title intro badges footnote logosCollection(limit: 12) { items { ${ASSET} } } }
          ... on CaseStudyRefsBlock { title intro caseStudySlugs }
          ... on TestimonialBlock { title testimonialIds quote author role company }
          ... on ComparisonTableBlock { title intro columns rows footnote }
          ... on PricingPackagesBlock { title intro packages footnote }
          ... on RichTextBlock { title content { json } }
          ... on VideoBlock { title youtubeId caption }
          ... on CtaBannerBlock { title intro ${CTA_FIELDS} }
          ... on LeadMagnetBlock { title intro ctaLabel leadMagnet { sys { id } assetId title description coverImage { ${ASSET} } } }
          ... on FaqBlock { title questionsCollection(limit: 12) { items { sys { id } question answer } } }
          ... on RegionalContactBlock { title intro office whatsappText }
        }
      }
    }
  }
}
`

/**
 * Every published page the public can reach: live pages (rendered) plus paused /
 * expired ones (they redirect or 404). Used at build time for generateStaticParams,
 * at runtime to 404 unknown slugs without a per-slug API call, and for the sitemap
 * (which keeps live, in-schedule, indexable pages only).
 */
export const CAMPAIGN_PAGE_LIST = /* GraphQL */ `
query CampaignPageList($skip: Int!, $preview: Boolean) {
  campaignPageCollection(where: { status_in: ["live", "paused", "expired"] }, limit: 200, skip: $skip, order: sys_publishedAt_DESC, preview: $preview) {
    total
    items {
      slug status startDate endDate redirectTo
      sys { id publishedAt }
      seo { noindex }
      variantOf { sys { id } }
    }
  }
}
`
