#!/usr/bin/env node
/**
 * Creates or updates the Contentful webhook that rebuilds the Netlify site
 * whenever content is published, unpublished or deleted.
 *
 *   node scripts/netlify/create-contentful-webhook.mjs <netlify-build-hook-url>
 *   NETLIFY_BUILD_HOOK_URL=... node scripts/netlify/create-contentful-webhook.mjs
 *   node scripts/netlify/create-contentful-webhook.mjs --list       # show existing webhooks (URLs masked)
 *   node scripts/netlify/create-contentful-webhook.mjs <url> --dry-run
 *
 * Reads CONTENTFUL_SPACE_ID, CONTENTFUL_MANAGEMENT_TOKEN and (optional)
 * CONTENTFUL_ENVIRONMENT (default "master") from the environment or .env.local.
 * Idempotent: a webhook with the same name is updated in place, so running it
 * again (e.g. after regenerating the build hook) is safe.
 *
 * The build hook URL is a secret (anyone holding it can trigger builds, which
 * cost Netlify credits). It is never printed in full. No dependencies; Node 20+.
 */
import { argValue, env, isBuildHookUrl, mask, requireEnv } from './env.mjs'

const WEBHOOK_NAME = 'Netlify — rebuild site on publish'
const TOPICS = [
  'Entry.publish',
  'Entry.unpublish',
  'Entry.delete',
  'Asset.publish',
  'Asset.unpublish',
  'Asset.delete',
]
const CMA = 'https://api.contentful.com'
const MEDIA_TYPE = 'application/vnd.contentful.management.v1+json'

const args = process.argv.slice(2)
const list = args.includes('--list')
const dryRun = args.includes('--dry-run')
if (args.includes('--help') || args.includes('-h')) {
  console.log('Usage: node scripts/netlify/create-contentful-webhook.mjs [<build-hook-url>] [--list] [--dry-run] [--environment <id>]')
  process.exit(0)
}

const spaceId = requireEnv('CONTENTFUL_SPACE_ID')
const token = requireEnv(
  'CONTENTFUL_MANAGEMENT_TOKEN',
  'Create one in Contentful: Settings > CMA tokens (personal access token).',
)
const environment = argValue(args, 'environment') || env('CONTENTFUL_ENVIRONMENT') || 'master'
const envArg = argValue(args, 'environment')
const hookUrl = args.find((a) => !a.startsWith('--') && a !== envArg) || env('NETLIFY_BUILD_HOOK_URL')

async function cma(method, pathname, { body, version } = {}) {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': MEDIA_TYPE }
  if (version !== undefined) headers['X-Contentful-Version'] = String(version)
  const res = await fetch(`${CMA}/spaces/${encodeURIComponent(spaceId)}${pathname}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15_000),
  })
  const text = await res.text()
  let json
  try {
    json = text ? JSON.parse(text) : {}
  } catch {
    json = {}
  }
  if (!res.ok) {
    const detail = json?.message || json?.sys?.id || res.statusText
    const errors = json?.details?.errors ? ` ${JSON.stringify(json.details.errors)}` : ''
    throw new Error(`Contentful ${method} ${pathname} failed: ${res.status} ${detail}${errors}`)
  }
  return json
}

async function listWebhooks() {
  const items = []
  let skip = 0
  for (;;) {
    const page = await cma('GET', `/webhook_definitions?limit=100&skip=${skip}`)
    items.push(...(page.items ?? []))
    skip += page.items?.length ?? 0
    if (!page.items?.length || skip >= (page.total ?? 0)) break
  }
  return items
}

function describe(w) {
  const filters = JSON.stringify(w.filters ?? [])
  return [
    `- ${w.name}  (id ${w.sys?.id}, version ${w.sys?.version}${w.active === false ? ', INACTIVE' : ''})`,
    `    url:     ${mask(w.url)}`,
    `    topics:  ${(w.topics ?? []).join(', ')}`,
    `    filters: ${filters}`,
  ].join('\n')
}

async function main() {
  if (list) {
    const items = await listWebhooks()
    if (!items.length) console.log(`No webhooks in space ${spaceId}.`)
    else console.log(`${items.length} webhook(s) in space ${spaceId}:\n${items.map(describe).join('\n')}`)
    return
  }

  if (!hookUrl) {
    console.error(
      'Pass the Netlify build hook URL as the first argument or set NETLIFY_BUILD_HOOK_URL.\n' +
        'Create it in Netlify: Project configuration > Build & deploy > Build hooks > Add build hook ("Contentful publish", branch main).',
    )
    process.exit(2)
  }
  if (!isBuildHookUrl(hookUrl)) {
    console.error(`That does not look like a Netlify build hook URL (expected https://api.netlify.com/build_hooks/<id>): ${mask(hookUrl)}`)
    process.exit(2)
  }

  const definition = {
    name: WEBHOOK_NAME,
    url: hookUrl,
    topics: TOPICS,
    // Only the environment the site is built from; sandbox environments never trigger builds.
    filters: [{ equals: [{ doc: 'sys.environment.sys.id' }, environment] }],
    headers: [],
    active: true,
    // Netlify ignores the body except to expose it to the build as INCOMING_HOOK_BODY,
    // so send a tiny JSON summary instead of the full entry payload.
    transformation: {
      method: 'POST',
      contentType: 'application/json; charset=utf-8',
      includeContentLength: true,
      body: {
        source: 'contentful',
        topic: '{ /topic }',
        type: '{ /payload/sys/type }',
        id: '{ /payload/sys/id }',
      },
    },
  }

  const existing = (await listWebhooks()).filter((w) => w.name === WEBHOOK_NAME)
  if (existing.length > 1) {
    console.warn(`Warning: ${existing.length} webhooks are named "${WEBHOOK_NAME}"; updating the first and leaving the rest. Delete duplicates in Contentful > Settings > Webhooks.`)
  }
  const current = existing[0]

  console.log(`${current ? 'Update' : 'Create'} webhook "${WEBHOOK_NAME}" in space ${spaceId}`)
  console.log(`  url:         ${mask(hookUrl)}`)
  console.log(`  topics:      ${TOPICS.join(', ')}`)
  console.log(`  environment: ${environment}`)
  if (dryRun) {
    console.log('Dry run: nothing changed.')
    return
  }

  const saved = current
    ? await cma('PUT', `/webhook_definitions/${encodeURIComponent(current.sys.id)}`, {
        body: definition,
        version: current.sys.version,
      })
    : await cma('POST', '/webhook_definitions', { body: definition })

  console.log(`Done: webhook id ${saved.sys?.id}, version ${saved.sys?.version}.`)
  console.log('Test it: publish any entry in Contentful, then check Netlify > Deploys for a build triggered by the hook.')
  console.log('Delivery log: Contentful > Settings > Webhooks > this webhook > Activity log.')
}

main().catch((err) => {
  // Contentful validation errors can echo submitted values: mask the hook URL.
  let message = String(err?.message ?? err)
  if (hookUrl) message = message.split(hookUrl).join(mask(hookUrl))
  console.error(message)
  process.exit(1)
})
