import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { leadMagnets } from '@/data/content'
import { DownloadSecretMissingError, verifyDownloadToken } from '@/lib/downloads'
import { SITE_URL } from '@/data/company'

/**
 * Serves gated lead magnets from private/downloads/ using a signed, expiring
 * token issued by /api/lead. Files are NOT in public/, so they cannot be
 * hotlinked or indexed.
 *
 * Runs as a Netlify Function. The files must be bundled with it:
 *   next.config.ts  outputFileTracingIncludes: { '/api/download/\\[token\\]': ['./private/downloads/**\/*'] }
 *   netlify.toml    [functions] included_files = ["private/downloads/**", ...] (second safeguard)
 * Keep files small (a few MB): the whole file is read into memory and returned
 * in one response (Netlify Functions cap synchronous responses at ~6 MB).
 */

const DOWNLOAD_DIR = path.join(process.cwd(), 'private', 'downloads')

const CONTENT_TYPES: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.csv': 'text/csv; charset=utf-8',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.zip': 'application/zip',
}

const BASE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
}

function textResponse(status: number, message: string) {
  return new Response(message, {
    status,
    headers: { ...BASE_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' },
  })
}

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params

  let verified: ReturnType<typeof verifyDownloadToken>
  try {
    verified = verifyDownloadToken(decodeURIComponent(token))
  } catch (err) {
    if (err instanceof DownloadSecretMissingError) {
      console.error('[download] DOWNLOAD_SIGNING_SECRET is not set in production')
      return textResponse(500, 'Downloads are temporarily unavailable. Please contact us.')
    }
    throw err
  }

  if (!verified.ok) {
    const msg =
      verified.reason === 'expired'
        ? `This download link has expired. Please request the resource again at ${SITE_URL}.`
        : 'This download link is not valid.'
    return textResponse(verified.reason === 'expired' ? 410 : 404, msg)
  }

  const asset = leadMagnets.find((a) => a.id === verified.assetId)
  if (!asset) return textResponse(404, 'This resource is no longer available.')

  // Path-traversal safe: only a bare file name inside DOWNLOAD_DIR is allowed.
  const fileName = path.basename(asset.fileName)
  const filePath = path.resolve(DOWNLOAD_DIR, fileName)
  if (!filePath.startsWith(DOWNLOAD_DIR + path.sep)) return textResponse(404, 'Not found')

  let data: Buffer
  try {
    data = await readFile(filePath)
  } catch {
    console.error(`[download] file missing: ${fileName}`)
    return textResponse(404, 'This resource is temporarily unavailable. Please contact us.')
  }

  const ext = path.extname(fileName).toLowerCase()
  return new Response(new Uint8Array(data), {
    status: 200,
    headers: {
      ...BASE_HEADERS,
      'Content-Type': CONTENT_TYPES[ext] ?? 'application/octet-stream',
      'Content-Length': String(data.byteLength),
      'Content-Disposition': `attachment; filename="${fileName.replace(/"/g, '')}"`,
    },
  })
}
