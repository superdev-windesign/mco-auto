import type { CarModel } from './cars'

// Demo sales figures generated for the Motor Cosmo prototype. Replace with real
// VAHAN / dispatch data from the Admin panel or an import before going live.

export const SALES_MONTHS = ['2026-10', '2026-09', '2026-08']

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0) / 4294967295
}

// Popularity weights for the most common nameplates so the table looks believable.
const BOOST: Record<string, number> = {
  'maruti-wagon-r': 2.4, 'maruti-swift': 2.2, 'maruti-dzire': 2.1, 'maruti-brezza': 2.25, 'maruti-ertiga': 2.05,
  'maruti-baleno': 1.9, 'maruti-fronx': 1.8, 'hyundai-creta': 1.85, 'tata-punch': 1.8, 'tata-nexon': 1.85,
  'mahindra-scorpio-n': 1.6, 'mahindra-thar-roxx': 1.2, 'toyota-innova-hycross': 1.1, 'kia-sonet': 1.05,
  'hyundai-venue': 1.2, 'mahindra-xuv-3xo': 1.0, 'kia-seltos': 1.0, 'maruti-grand-vitara': 1.25, 'mahindra-bolero': 1.1,
  'tata-tiago': 0.9, 'kia-carens-clavis': 0.95, 'toyota-hyryder': 0.85, 'mahindra-xuv700': 0.95,
}

export interface SalesRow {
  slug: string
  units: number
  lastYear: number
}

export function salesFor(cars: CarModel[], month: string): SalesRow[] {
  return cars
    .filter((c) => c.status !== 'upcoming' && c.launched <= month)
    .map((c) => {
      const base = c.price[0] < 15 ? 9000 / Math.sqrt(c.price[0]) : c.price[0] < 40 ? 6000 / c.price[0] : 900 / Math.sqrt(c.price[0])
      const b = BOOST[c.slug] ?? 0.5
      const units = Math.round(base * b * (0.75 + hash(c.slug + month) * 0.5) * (c.fuels[0] === 'Electric' ? 0.35 : 1))
      const isNew = c.launched > '2025-10'
      const lastYear = isNew ? 0 : Math.round(units * (0.78 + hash(month + c.slug) * 0.45))
      return { slug: c.slug, units, lastYear }
    })
    .sort((a, b) => b.units - a.units)
}
