import Script from 'next/script'

/**
 * Tag layer: Consent Mode v2 defaults → CookieYes (optional) → GTM (optional).
 *
 * Usage in app/layout.tsx (server component):
 *   <head>
 *     <TagManagerHead />
 *     ...
 *   </head>
 *   <body>
 *     <TagManagerNoScript />
 *     ...
 *   </body>
 *
 * Env: NEXT_PUBLIC_GTM_ID (GTM-XXXXXXX), NEXT_PUBLIC_COOKIEYES_ID.
 * With neither set, only the dataLayer + consent defaults are emitted (harmless).
 * GA4, Google Ads, LinkedIn, UET, Clarity and HubSpot tracking are configured
 * INSIDE GTM, never in code (see marketing/measurement-plan.md).
 */

const GTM_ID = sanitiseId(process.env.NEXT_PUBLIC_GTM_ID, /^GTM-[A-Z0-9]{4,12}$/)
const COOKIEYES_ID = sanitiseId(process.env.NEXT_PUBLIC_COOKIEYES_ID, /^[a-zA-Z0-9]{8,64}$/)

function sanitiseId(value: string | undefined, pattern: RegExp): string | undefined {
  const v = value?.trim()
  return v && pattern.test(v) ? v : undefined
}

/**
 * Regions that require opt-in for advertising/analytics storage:
 * EEA (EU27 + IS, LI, NO), UK, Switzerland, and the GCC opt-in regimes
 * Saudi Arabia (PDPL), Oman (PDPL) and Qatar (PDPPL).
 */
const OPT_IN_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
  'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'GB', 'CH',
  'SA', 'OM', 'QA',
]

/*
 * LEGAL REVIEW REQUIRED: consent defaults by region.
 *  - OPT_IN_REGIONS: everything denied until the visitor accepts in the banner.
 *  - Everywhere else (incl. IN, AE, KW, BH): granted with a notice and opt-out.
 *    Revisit India before the DPDP Rules' core obligations apply (~13 May 2027).
 * Google applies the most specific matching region, so the region-scoped call
 * wins over the global one for visitors in OPT_IN_REGIONS.
 */
const consentDefaultScript = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  region: ${JSON.stringify(OPT_IN_REGIONS)},
  wait_for_update: 500
});
gtag('consent', 'default', {
  ad_storage: 'granted',
  ad_user_data: 'granted',
  ad_personalization: 'granted',
  analytics_storage: 'granted',
  wait_for_update: 500
});
gtag('set', 'url_passthrough', true);
gtag('set', 'ads_data_redaction', true);
`.trim()

const gtmScript = (id: string) =>
  `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');`

/** Render inside <head> of the root layout. */
export function TagManagerHead() {
  return (
    <>
      {/* Plain inline script: must execute synchronously before CookieYes and GTM. */}
      <script id="consent-default" dangerouslySetInnerHTML={{ __html: consentDefaultScript }} />
      {COOKIEYES_ID ? (
        // Synchronous on purpose: the CMP must be ready before GTM fires tags.
        // eslint-disable-next-line @next/next/no-sync-scripts
        <script
          id="cookieyes"
          type="text/javascript"
          src={`https://cdn-cookieyes.com/client_data/${COOKIEYES_ID}/script.js`}
        />
      ) : null}
      {GTM_ID ? (
        <Script id="gtm" strategy="afterInteractive">
          {gtmScript(GTM_ID)}
        </Script>
      ) : null}
    </>
  )
}

/** Render as the first child of <body> in the root layout. */
export function TagManagerNoScript() {
  if (!GTM_ID) return null
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: 'none', visibility: 'hidden' }}
        title="Google Tag Manager"
      />
    </noscript>
  )
}
