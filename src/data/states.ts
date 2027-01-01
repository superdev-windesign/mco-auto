// Indicative road-tax slabs by state (% of ex-showroom) for private cars.
// slabs: [up to ₹5L, ₹5–10L, ₹10–20L, above ₹20L]. dieselAdd is added percentage points.
// Electric cars have their own rules, in EV_TAX below. These are simplified estimates.

export interface StateTax {
  code: string
  name: string
  slabs: [number, number, number, number]
  dieselAdd: number
  reg: number // registration + smart card + number plate (HSRP), ₹
  local?: { label: string; amount: number; taxShare?: number } // taxShare: % of the road tax, added to the amount
}

export const STATES: StateTax[] = [
  { code: 'AN', name: 'Andaman & Nicobar Islands', slabs: [3, 4, 5, 6], dieselAdd: 0, reg: 2500 },
  { code: 'AP', name: 'Andhra Pradesh', slabs: [12, 12, 14, 14], dieselAdd: 0, reg: 3500 },
  { code: 'AR', name: 'Arunachal Pradesh', slabs: [6, 7, 8, 9], dieselAdd: 0, reg: 2500 },
  { code: 'AS', name: 'Assam', slabs: [5, 7, 8, 9], dieselAdd: 0, reg: 3000 },
  { code: 'BR', name: 'Bihar', slabs: [8, 9, 10, 12], dieselAdd: 0, reg: 3000 },
  { code: 'CH', name: 'Chandigarh', slabs: [6, 6, 8, 8], dieselAdd: 0, reg: 3000 },
  { code: 'CG', name: 'Chhattisgarh', slabs: [8, 8, 9, 9], dieselAdd: 0, reg: 3000 },
  { code: 'DN', name: 'Dadra & Nagar Haveli and Daman & Diu', slabs: [4, 5, 6, 8], dieselAdd: 0, reg: 2500 },
  { code: 'DL', name: 'Delhi', slabs: [4, 7, 10, 12.5], dieselAdd: 2.5, reg: 3500, local: { label: 'MCD parking charge', amount: 4000 } },
  { code: 'GA', name: 'Goa', slabs: [9, 9, 11, 11], dieselAdd: 0, reg: 3000 },
  { code: 'GJ', name: 'Gujarat', slabs: [6, 6, 6, 6], dieselAdd: 0, reg: 3200 },
  { code: 'HR', name: 'Haryana', slabs: [5, 8, 10, 10], dieselAdd: 0, reg: 3500 },
  { code: 'HP', name: 'Himachal Pradesh', slabs: [6, 7, 7.5, 8], dieselAdd: 0, reg: 3000 },
  { code: 'JK', name: 'Jammu & Kashmir', slabs: [9, 9, 9, 9], dieselAdd: 0, reg: 3000 },
  { code: 'JH', name: 'Jharkhand', slabs: [6, 6, 6, 6], dieselAdd: 0, reg: 3000 },
  { code: 'KA', name: 'Karnataka', slabs: [13, 14, 17, 18], dieselAdd: 0, reg: 3500, local: { label: 'Cess: 11% of road tax, plus ₹1,000', amount: 1000, taxShare: 11 } },
  { code: 'KL', name: 'Kerala', slabs: [9, 11, 13, 21], dieselAdd: 0, reg: 3500 },
  { code: 'LA', name: 'Ladakh', slabs: [9, 9, 9, 9], dieselAdd: 0, reg: 3000 },
  { code: 'LD', name: 'Lakshadweep', slabs: [6, 6, 7, 7], dieselAdd: 0, reg: 2500 },
  { code: 'MP', name: 'Madhya Pradesh', slabs: [8, 8, 12, 14], dieselAdd: 0, reg: 3200 },
  { code: 'MH', name: 'Maharashtra', slabs: [11, 11, 12, 13], dieselAdd: 2, reg: 3500, local: { label: 'Green and local charges', amount: 1500 } },
  { code: 'MN', name: 'Manipur', slabs: [3, 4, 5, 6], dieselAdd: 0, reg: 2500 },
  { code: 'ML', name: 'Meghalaya', slabs: [4, 5, 6, 7], dieselAdd: 0, reg: 2500 },
  { code: 'MZ', name: 'Mizoram', slabs: [4, 5, 6, 7], dieselAdd: 0, reg: 2500 },
  { code: 'NL', name: 'Nagaland', slabs: [4, 5, 6, 7], dieselAdd: 0, reg: 2500 },
  { code: 'OD', name: 'Odisha', slabs: [6, 8, 10, 12], dieselAdd: 0, reg: 3000 },
  { code: 'PY', name: 'Puducherry', slabs: [4, 5, 6, 8], dieselAdd: 0, reg: 2500 },
  { code: 'PB', name: 'Punjab', slabs: [9, 9, 11, 11], dieselAdd: 0, reg: 3500 },
  { code: 'RJ', name: 'Rajasthan', slabs: [6, 8, 10, 10], dieselAdd: 1, reg: 3200 },
  { code: 'SK', name: 'Sikkim', slabs: [3, 4, 5, 6], dieselAdd: 0, reg: 2500 },
  { code: 'TN', name: 'Tamil Nadu', slabs: [12, 13, 15, 20], dieselAdd: 0, reg: 3500 },
  { code: 'TS', name: 'Telangana', slabs: [13, 14, 17, 18], dieselAdd: 0, reg: 3500 },
  { code: 'TR', name: 'Tripura', slabs: [5, 5, 6, 7], dieselAdd: 0, reg: 2500 },
  { code: 'UP', name: 'Uttar Pradesh', slabs: [8, 8, 10, 10], dieselAdd: 0, reg: 3200 },
  { code: 'UK', name: 'Uttarakhand', slabs: [8, 9, 10, 10], dieselAdd: 0, reg: 3000 },
  { code: 'WB', name: 'West Bengal', slabs: [7, 8, 9, 10], dieselAdd: 0, reg: 3200 },
]

/** What an electric car pays: a percentage of the ex-showroom price, or a share of the petrol rate above. */
export type EvCharge = number | { share: number }

export interface EvTax {
  bands: [upToLakh: number, charge: EvCharge][]
  /** Last day (2027-12-31) or last month (2027-01) of the concession. After it the calculator charges the petrol rate. */
  until?: string
  /** Shown to the visitor when sources differ or an order is still awaited. */
  ask?: string
}

const flat = (charge: EvCharge): EvTax['bands'] => [[Infinity, charge]]

/**
 * Road tax on a private battery-electric car. A state that is not listed has no concession that we could find, so
 * its petrol rate applies. Change EV_CHECKED together with the rules.
 * Karnataka: Bill 12 of 2026 (prsindia.org). Kerala: Finance Bill 2026 (onmanorama.com, cartoq.com). Others:
 * thatsmyev.com/blogs/ev-road-tax-by-state-india, mycarhelpline.com, evtrucktrade.com/rules.html, meraev.com/subsidy.
 */
export const EV_TAX: Record<string, EvTax> = {
  AP: { bands: flat(0) },
  AS: { bands: flat(0), until: '2026-09', ask: 'The five-year waiver ended around September 2026 and we found no extension.' },
  BR: { bands: flat({ share: 0.5 }), ask: 'Some guides still show a full waiver.' },
  CH: { bands: flat(0), until: '2028-03-17' },
  CG: { bands: flat({ share: 0.75 }), until: '2027-08-31' },
  DL: { bands: [[30, 0], [Infinity, { share: 1 }]], until: '2030-03-31' },
  GA: { bands: flat(0) },
  GJ: { bands: flat(1), until: '2027-03-31', ask: 'Some guides say the 1% rate ended in March 2026 and 6% applies.' },
  HR: { bands: [[30, 0], [Infinity, { share: 0.5 }]] },
  HP: { bands: flat(0), until: '2027-01' },
  JK: { bands: flat(0) },
  JH: { bands: flat({ share: 1 }), ask: 'The state policy promises 25% off, but we found no order that puts it into effect.' },
  KA: { bands: [[10, 5], [25, 8], [Infinity, 10]] },
  KL: { bands: [[10, 3], [20, 5], [40, 10], [Infinity, 15]] },
  LA: { bands: flat(0), until: '2027-08-16' },
  MP: { bands: flat(4), ask: 'The full waiver ended on 26 March 2026. Some price sites now show the petrol rate instead of 4%.' },
  MH: { bands: flat(0), until: '2030-03-31' },
  ML: { bands: flat(0), until: '2029-10' },
  OD: { bands: flat(0), until: '2026-12-31', ask: 'We found no extension beyond 31 December 2026 yet.' },
  PY: { bands: flat({ share: 0.5 }) },
  PB: { bands: flat(0), until: '2027-02-20' },
  RJ: { bands: flat(0), until: '2027-08-31' },
  TN: { bands: flat(0), until: '2027-12-31' },
  TS: { bands: flat(0), until: '2027-12-31', ask: 'The extension to 2027 was announced on 29 December 2026. The written order was still awaited.' },
  UP: { bands: flat(0), until: '2027-10-13', ask: 'Some reports limit the waiver to electric cars made in Uttar Pradesh.' },
  UK: { bands: flat(0) },
  WB: { bands: flat(0), ask: 'The last waiver notice we found ran to March 2025, but price sites still show no road tax.' },
}
export const EV_CHECKED = '2026-12-31'

export const CITIES: { slug: string; name: string; state: string }[] = [
  { slug: 'delhi', name: 'Delhi', state: 'DL' },
  { slug: 'mumbai', name: 'Mumbai', state: 'MH' },
  { slug: 'pune', name: 'Pune', state: 'MH' },
  { slug: 'bengaluru', name: 'Bengaluru', state: 'KA' },
  { slug: 'hyderabad', name: 'Hyderabad', state: 'TS' },
  { slug: 'chennai', name: 'Chennai', state: 'TN' },
  { slug: 'kolkata', name: 'Kolkata', state: 'WB' },
  { slug: 'ahmedabad', name: 'Ahmedabad', state: 'GJ' },
  { slug: 'jaipur', name: 'Jaipur', state: 'RJ' },
  { slug: 'lucknow', name: 'Lucknow', state: 'UP' },
  { slug: 'chandigarh', name: 'Chandigarh', state: 'CH' },
  { slug: 'indore', name: 'Indore', state: 'MP' },
]

export const stateByCode = (c: string) => STATES.find((s) => s.code === c) ?? STATES.find((s) => s.code === 'DL')!

// Delhi pump prices used by every running-cost sum, and a typical home rate for electricity. Visitors can change them in the ownership cost tool.
// Source: https://www.v3cars.com/fuel-price-in-india. Change FUEL_CHECKED together with the prices.
export const FUEL_PRICE = { Petrol: 102.12, Diesel: 95.2, CNG: 86.98, Electric: 9, Hybrid: 102.12 }
export const FUEL_CHECKED = '2026-12-28'
