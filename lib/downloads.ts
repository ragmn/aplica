import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Signed, expiring download tokens for gated lead magnets.
 * token = base64url(JSON {a: assetId, e: expiryEpochSeconds}) + '.' + base64url(HMAC-SHA256)
 * Secret: DOWNLOAD_SIGNING_SECRET (required in production).
 */

export const DOWNLOAD_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60

const DEV_SECRET = 'aplica-dev-only-download-secret-do-not-use-in-production'

export class DownloadSecretMissingError extends Error {
  constructor() {
    super('DOWNLOAD_SIGNING_SECRET is not set')
    this.name = 'DownloadSecretMissingError'
  }
}

let warned = false

function getSecret(): string {
  const secret = process.env.DOWNLOAD_SIGNING_SECRET
  if (secret && secret.length >= 16) return secret
  if (process.env.NODE_ENV === 'production') throw new DownloadSecretMissingError()
  if (!warned) {
    warned = true
    console.warn('[downloads] DOWNLOAD_SIGNING_SECRET missing or too short; using an insecure dev secret')
  }
  return DEV_SECRET
}

function b64url(buf: Buffer): string {
  return buf.toString('base64url')
}

function sign(payload: string, secret: string): Buffer {
  return createHmac('sha256', secret).update(payload).digest()
}

export function signDownloadToken(assetId: string, ttlSeconds = DOWNLOAD_TOKEN_TTL_SECONDS): string {
  const secret = getSecret()
  const payload = b64url(
    Buffer.from(JSON.stringify({ a: assetId, e: Math.floor(Date.now() / 1000) + ttlSeconds })),
  )
  return `${payload}.${b64url(sign(payload, secret))}`
}

export type VerifyResult =
  | { ok: true; assetId: string; expiresAt: number }
  | { ok: false; reason: 'malformed' | 'bad_signature' | 'expired' }

/** Throws DownloadSecretMissingError in production when the secret is missing. */
export function verifyDownloadToken(token: string): VerifyResult {
  const secret = getSecret()
  if (typeof token !== 'string' || token.length > 1000) return { ok: false, reason: 'malformed' }
  const [payload, signature, extra] = token.split('.')
  if (!payload || !signature || extra !== undefined) return { ok: false, reason: 'malformed' }

  const expected = sign(payload, secret)
  let given: Buffer
  try {
    given = Buffer.from(signature, 'base64url')
  } catch {
    return { ok: false, reason: 'malformed' }
  }
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return { ok: false, reason: 'bad_signature' }
  }

  let data: { a?: unknown; e?: unknown }
  try {
    data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
  } catch {
    return { ok: false, reason: 'malformed' }
  }
  if (typeof data.a !== 'string' || typeof data.e !== 'number') return { ok: false, reason: 'malformed' }
  if (data.e < Math.floor(Date.now() / 1000)) return { ok: false, reason: 'expired' }
  return { ok: true, assetId: data.a, expiresAt: data.e }
}
