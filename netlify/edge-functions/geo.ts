/**
 * GET /api/geo -> { "country": "AE" }
 *
 * Returns the visitor's country from Netlify's IP geolocation so static pages
 * can pick the right WhatsApp number (lib/useWhatsAppOffice.ts). Runs only on
 * this path, not on page requests. Not cached: the answer differs per visitor.
 */
const geo = (_request: Request, context: { geo?: { country?: { code?: string } } }) =>
  Response.json(
    { country: context.geo?.country?.code ?? null },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )

export default geo

export const config = { path: '/api/geo' }
