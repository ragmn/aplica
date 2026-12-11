import { offices, type Office } from '@/data/company'
import type { CampaignMarket } from './types'

export type Currency = 'USD' | 'AED' | 'SAR' | 'INR'

const GCC: CampaignMarket[] = ['UAE', 'KSA', 'Qatar', 'Oman', 'Kuwait', 'Bahrain', 'GCC']

/** India-only pages use the Bengaluru office; everything else uses Dubai (GCC HQ). */
export function officeForMarkets(markets: CampaignMarket[]): Office {
  const hasIndia = markets.includes('India')
  const hasGcc = markets.some((m) => GCC.includes(m))
  return hasIndia && !hasGcc ? offices.india : offices.uae
}

/** True when the page targets both GCC and India (show both offices). */
export function isMultiRegion(markets: CampaignMarket[]): boolean {
  return markets.includes('India') && markets.some((m) => GCC.includes(m))
}

/** Currency for prices on the page: single-market pages get local currency, else USD. */
export function currencyForMarkets(markets: CampaignMarket[]): Currency {
  if (markets.length === 1) {
    if (markets[0] === 'UAE') return 'AED'
    if (markets[0] === 'KSA') return 'SAR'
    if (markets[0] === 'India') return 'INR'
  }
  return 'USD'
}

const COUNTRY_NAMES: Record<CampaignMarket, string[]> = {
  UAE: ['United Arab Emirates'],
  KSA: ['Saudi Arabia'],
  Qatar: ['Qatar'],
  Oman: ['Oman'],
  Kuwait: ['Kuwait'],
  Bahrain: ['Bahrain'],
  GCC: ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain'],
  India: ['India'],
}

/** Country names for schema.org areaServed. */
export function countriesForMarkets(markets: CampaignMarket[]): string[] {
  const list = markets.length ? markets : (['GCC', 'India'] as CampaignMarket[])
  return Array.from(new Set(list.flatMap((m) => COUNTRY_NAMES[m])))
}

/** Lower-case market value for the dataLayer (`market` dimension). */
export function marketParam(markets: CampaignMarket[]): string {
  return markets.length ? markets.map((m) => m.toLowerCase()).join(',') : 'unknown'
}
