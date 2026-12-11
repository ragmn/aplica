#!/usr/bin/env node
/**
 * Creates/updates the campaign-page content model in Contentful (idempotent).
 *
 *   node scripts/contentful/setup-model.mjs            # apply
 *   node scripts/contentful/setup-model.mjs --dry-run  # show what would change
 *
 * Needs CONTENTFUL_SPACE_ID, CONTENTFUL_ENVIRONMENT (default master) and
 * CONTENTFUL_MANAGEMENT_TOKEN in .env.local. The model lives in ./model.mjs.
 *
 * Note: removing or renaming a field that already holds content needs a manual
 * step in Contentful (omit → delete). This script only adds and updates fields;
 * fields that exist in Contentful but not in model.mjs are kept and reported.
 */
import { cma, loadEnv, requireEnv, sortKeys, spaceBase, stats } from './lib.mjs'
import { CONTENT_TYPES } from './model.mjs'

const FREE_PLAN_LIMIT = 25
const dryRun = process.argv.includes('--dry-run')

loadEnv()
requireEnv('CONTENTFUL_SPACE_ID', 'CONTENTFUL_MANAGEMENT_TOKEN')

function normalizeFields(fields) {
  return JSON.stringify(
    sortKeys(fields.map((f) => ({
      id: f.id,
      name: f.name,
      type: f.type,
      localized: f.localized,
      required: f.required,
      validations: f.validations ?? [],
      items: f.items ?? null,
      linkType: f.linkType ?? null,
      defaultValue: f.defaultValue ?? null,
      disabled: Boolean(f.disabled),
      omitted: Boolean(f.omitted),
    })))
  )
}

async function upsertContentType(def, existingIds) {
  const path = `${spaceBase()}/content_types/${def.id}`
  const current = await cma('GET', path, { allow404: true })

  // Keep fields that exist remotely but are no longer in the model (data safety).
  let fields = def.fields
  const extra = current ? current.fields.filter((f) => !def.fields.some((d) => d.id === f.id)) : []
  if (extra.length) {
    console.warn(`  ! ${def.id}: fields not in model.mjs kept as-is: ${extra.map((f) => f.id).join(', ')}`)
    fields = [...def.fields, ...extra]
  }

  const body = { name: def.name, description: def.description, displayField: def.displayField, fields }

  if (current) {
    const unchanged =
      current.name === body.name &&
      (current.description ?? '') === body.description &&
      current.displayField === body.displayField &&
      normalizeFields(current.fields) === normalizeFields(fields)
    const isActive = current.sys.publishedVersion && current.sys.version === current.sys.publishedVersion + 1
    if (unchanged && isActive) return { action: 'unchanged' }
    if (dryRun) return { action: unchanged ? 'activate' : 'update' }
    const updated = unchanged ? current : await cma('PUT', path, { body, version: current.sys.version })
    await cma('PUT', `${path}/published`, { version: updated.sys.version })
    return { action: unchanged ? 'activated' : 'updated' }
  }

  if (existingIds.size >= FREE_PLAN_LIMIT) {
    throw new Error(`Refusing to create ${def.id}: the space already has ${existingIds.size} content types (free plan limit ${FREE_PLAN_LIMIT}).`)
  }
  if (dryRun) return { action: 'create' }
  const created = await cma('PUT', path, { body })
  await cma('PUT', `${path}/published`, { version: created.sys.version })
  existingIds.add(def.id)
  return { action: 'created' }
}

async function updateEditorInterface(def) {
  const path = `${spaceBase()}/content_types/${def.id}/editor_interface`
  if (dryRun) return 'skipped (dry run)'
  // The editor interface appears a moment after the content type is activated.
  let current
  for (let i = 0; i < 10; i++) {
    current = await cma('GET', path, { allow404: true })
    if (current) break
    await new Promise((r) => setTimeout(r, 1000))
  }
  if (!current) throw new Error(`Editor interface for ${def.id} not found`)

  const ours = new Map(def.controls.map((c) => [c.fieldId, c]))
  const controls = [
    ...def.controls.map((c) => {
      const settings = Object.fromEntries(Object.entries(c.settings ?? {}).filter(([, v]) => v !== undefined && v !== ''))
      return { fieldId: c.fieldId, widgetNamespace: c.widgetNamespace, widgetId: c.widgetId, ...(Object.keys(settings).length ? { settings } : {}) }
    }),
    // keep controls of fields we do not manage
    ...(current.controls ?? []).filter((c) => !ours.has(c.fieldId)),
  ]
  const same = JSON.stringify(sortKeys(current.controls ?? [])) === JSON.stringify(sortKeys(controls))
  if (same) return 'unchanged'
  await cma('PUT', path, { body: { ...current, controls, sys: undefined }, version: current.sys.version })
  return 'updated'
}

async function main() {
  const t0 = Date.now()
  console.log(`Contentful model setup${dryRun ? ' (dry run)' : ''}: ${CONTENT_TYPES.length} content types in model.mjs`)
  if (CONTENT_TYPES.length > FREE_PLAN_LIMIT - 3) {
    throw new Error(`model.mjs defines ${CONTENT_TYPES.length} content types; keep at least 3 below the free-plan limit of ${FREE_PLAN_LIMIT}.`)
  }

  const all = await cma('GET', `${spaceBase()}/content_types?limit=1000`)
  const existingIds = new Set(all.items.map((c) => c.sys.id))
  const foreign = [...existingIds].filter((id) => !CONTENT_TYPES.some((d) => d.id === id))
  const projected = new Set([...existingIds, ...CONTENT_TYPES.map((d) => d.id)]).size
  if (projected > FREE_PLAN_LIMIT) {
    throw new Error(`Applying the model would give ${projected} content types (limit ${FREE_PLAN_LIMIT}). Other types in the space: ${foreign.join(', ')}`)
  }

  const summary = []
  for (const def of CONTENT_TYPES) {
    const { action } = await upsertContentType(def, existingIds)
    const ei = await updateEditorInterface(def)
    summary.push({ contentType: def.id, fields: def.fields.length, model: action, editor: ei })
    console.log(`  ${def.id.padEnd(22)} ${String(def.fields.length).padStart(2)} fields  model: ${action.padEnd(9)} editor: ${ei}`)
  }

  console.log('')
  console.log(`Content types in space after run: ${projected} / ${FREE_PLAN_LIMIT}${foreign.length ? ` (incl. other types: ${foreign.join(', ')})` : ''}`)
  console.log(`CMA requests: ${stats.requests} (retries: ${stats.retries}) in ${((Date.now() - t0) / 1000).toFixed(1)}s`)
}

main().catch((err) => {
  console.error(`\nFAILED: ${err.message}`)
  process.exit(1)
})
