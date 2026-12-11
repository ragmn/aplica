#!/usr/bin/env node
/**
 * Creates/updates the Contentful "Content preview" for campaign pages (idempotent).
 *
 *   node scripts/contentful/setup-preview.mjs [https://aplicatech.com]
 *
 * Preview URL: <site>/api/draft?secret=<CONTENTFUL_PREVIEW_SECRET>&slug={entry.fields.slug}
 * The site defaults to NEXT_PUBLIC_SITE_URL, else https://aplicatech.com.
 * The secret is read from .env.local and is never printed. It must equal the
 * CONTENTFUL_PREVIEW_SECRET set in Netlify, or "Open preview" returns 401.
 */
import { cma, loadEnv, requireEnv } from './lib.mjs'

loadEnv()
requireEnv('CONTENTFUL_SPACE_ID', 'CONTENTFUL_MANAGEMENT_TOKEN', 'CONTENTFUL_PREVIEW_SECRET')

const NAME = 'Aplica website'
const site = (process.argv[2] || process.env.NEXT_PUBLIC_SITE_URL || 'https://aplicatech.com').replace(/\/+$/, '')
if (!/^https:\/\//.test(site)) {
  console.error('Site URL must start with https://')
  process.exit(1)
}

const base = `/spaces/${encodeURIComponent(process.env.CONTENTFUL_SPACE_ID)}/preview_environments`
const url = `${site}/api/draft?secret=${encodeURIComponent(process.env.CONTENTFUL_PREVIEW_SECRET)}&slug={entry.fields.slug}`

const body = {
  name: NAME,
  description: 'Opens campaign pages (/lp/<slug>) in Draft Mode on the live site.',
  configurations: [{ contentType: 'campaignPage', enabled: true, url }],
}

const list = await cma('GET', base)
const existing = list.items.find((p) => p.name === NAME)
if (existing) {
  await cma('PUT', `${base}/${existing.sys.id}`, { body, version: existing.sys.version })
  console.log(`Updated content preview "${NAME}" → ${site}/api/draft?secret=***&slug={entry.fields.slug}`)
} else {
  await cma('POST', base, { body })
  console.log(`Created content preview "${NAME}" → ${site}/api/draft?secret=***&slug={entry.fields.slug}`)
}
const others = list.items.filter((p) => p.name !== NAME).map((p) => p.name)
if (others.length) console.log(`Other content previews left unchanged: ${others.join(', ')}`)
