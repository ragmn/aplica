import { markets } from '@/data/company'
import type { CmsFormField } from './types'

/**
 * Country choices for campaign forms (target markets first). Labels match
 * data/company.ts market names, which the /api/lead route maps to target_market.
 */
export const COUNTRY_OPTIONS = [...markets.map((m) => m.name), 'Other'].map((c) => ({ label: c, value: c }))

/** Used when a formConfig has no (valid) `fields` JSON. */
export const DEFAULT_FORM_FIELDS: CmsFormField[] = [
  { name: 'firstname', label: 'First name', type: 'text', required: true, width: 'half', autoComplete: 'given-name' },
  { name: 'email', label: 'Work email', type: 'email', required: true, width: 'half', autoComplete: 'email' },
  { name: 'phone', label: 'Phone (with country code)', type: 'tel', required: true, width: 'half', autoComplete: 'tel' },
  { name: 'company', label: 'Company', type: 'text', required: true, width: 'half', autoComplete: 'organization' },
  { name: 'country', label: 'Country', type: 'select', required: true, width: 'full', options: COUNTRY_OPTIONS, autoComplete: 'country-name' },
  { name: 'message', label: 'What would you like to discuss? (optional)', type: 'textarea', required: false, width: 'full' },
]
