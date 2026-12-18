'use client'

import { useSyncExternalStore } from 'react'
import { officeForCountry, officeForTimeZone, primaryOffice, type Office } from '@/data/company'

/**
 * Which office a generic WhatsApp button should open (see MIDDLE_EAST_COUNTRIES).
 *
 * Pages are static, so the HTML ships with the Dubai number. After hydration:
 *   1. a country already looked up this session (sessionStorage), or
 *   2. the browser time zone, applied at once, then
 *   3. the IP country from the /api/geo edge function, which wins when it answers.
 * One lookup per tab session, shared by every button on the page.
 */
const STORAGE_KEY = 'aplica_geo_country'

let current: Office | null = null
let started = false
const listeners = new Set<() => void>()

function set(office: Office) {
  if (office.id === current?.id) return
  current = office
  listeners.forEach((l) => l())
}

function start() {
  if (started || typeof window === 'undefined') return
  started = true

  let cached: string | null = null
  try {
    cached = sessionStorage.getItem(STORAGE_KEY)
  } catch {}
  if (cached) {
    set(officeForCountry(cached))
    return
  }

  try {
    set(officeForTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone))
  } catch {}

  fetch('/api/geo', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((data: { country?: string | null } | null) => {
      const country = data?.country
      if (!country) return
      try {
        sessionStorage.setItem(STORAGE_KEY, country)
      } catch {}
      set(officeForCountry(country))
    })
    .catch(() => {})
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  start()
  return () => listeners.delete(listener)
}

export function useWhatsAppOffice(): Office {
  return useSyncExternalStore(
    subscribe,
    () => current ?? primaryOffice,
    () => primaryOffice,
  )
}
