// Indicative road-tax slabs by state (% of ex-showroom) for private cars.
// slabs: [up to ₹5L, ₹5–10L, ₹10–20L, above ₹20L]. dieselAdd is added percentage points.
// evRate is the road tax for EVs (many states waive it). These are simplified estimates.

export interface StateTax {
  code: string
  name: string
  slabs: [number, number, number, number]
  dieselAdd: number
  evRate: number
  reg: number // registration + smart card + number plate (HSRP), ₹
  local?: { label: string; amount: number }
}

export const STATES: StateTax[] = [
  { code: 'AN', name: 'Andaman & Nicobar Islands', slabs: [3, 4, 5, 6], dieselAdd: 0, evRate: 0, reg: 2500 },
  { code: 'AP', name: 'Andhra Pradesh', slabs: [12, 12, 14, 14], dieselAdd: 0, evRate: 0, reg: 3500 },
  { code: 'AR', name: 'Arunachal Pradesh', slabs: [6, 7, 8, 9], dieselAdd: 0, evRate: 0, reg: 2500 },
  { code: 'AS', name: 'Assam', slabs: [5, 7, 8, 9], dieselAdd: 0, evRate: 0, reg: 3000 },
  { code: 'BR', name: 'Bihar', slabs: [8, 9, 10, 12], dieselAdd: 0, evRate: 0, reg: 3000 },
  { code: 'CH', name: 'Chandigarh', slabs: [6, 6, 8, 8], dieselAdd: 0, evRate: 0, reg: 3000 },
  { code: 'CG', name: 'Chhattisgarh', slabs: [8, 8, 9, 9], dieselAdd: 0, evRate: 0, reg: 3000 },
  { code: 'DN', name: 'Dadra & Nagar Haveli and Daman & Diu', slabs: [4, 5, 6, 8], dieselAdd: 0, evRate: 0, reg: 2500 },
  { code: 'DL', name: 'Delhi', slabs: [4, 7, 10, 12.5], dieselAdd: 2.5, evRate: 0, reg: 3500, local: { label: 'MCD parking charge', amount: 4000 } },
  { code: 'GA', name: 'Goa', slabs: [9, 9, 11, 11], dieselAdd: 0, evRate: 0, reg: 3000 },
  { code: 'GJ', name: 'Gujarat', slabs: [6, 6, 6, 6], dieselAdd: 0, evRate: 0, reg: 3200 },
  { code: 'HR', name: 'Haryana', slabs: [5, 8, 10, 10], dieselAdd: 0, evRate: 0, reg: 3500 },
  { code: 'HP', name: 'Himachal Pradesh', slabs: [6, 7, 7.5, 8], dieselAdd: 0, evRate: 0, reg: 3000 },
  { code: 'JK', name: 'Jammu & Kashmir', slabs: [9, 9, 9, 9], dieselAdd: 0, evRate: 0, reg: 3000 },
  { code: 'JH', name: 'Jharkhand', slabs: [6, 6, 6, 6], dieselAdd: 0, evRate: 0, reg: 3000 },
  { code: 'KA', name: 'Karnataka', slabs: [13, 14, 17, 18], dieselAdd: 0, evRate: 0, reg: 3500, local: { label: 'Cess on road tax (approx.)', amount: 2500 } },
  { code: 'KL', name: 'Kerala', slabs: [9, 11, 13, 21], dieselAdd: 0, evRate: 5, reg: 3500 },
  { code: 'LA', name: 'Ladakh', slabs: [9, 9, 9, 9], dieselAdd: 0, evRate: 0, reg: 3000 },
  { code: 'LD', name: 'Lakshadweep', slabs: [6, 6, 7, 7], dieselAdd: 0, evRate: 0, reg: 2500 },
  { code: 'MP', name: 'Madhya Pradesh', slabs: [8, 8, 12, 14], dieselAdd: 0, evRate: 0, reg: 3200 },
  { code: 'MH', name: 'Maharashtra', slabs: [11, 11, 12, 13], dieselAdd: 2, evRate: 0, reg: 3500, local: { label: 'Green and local charges', amount: 1500 } },
  { code: 'MN', name: 'Manipur', slabs: [3, 4, 5, 6], dieselAdd: 0, evRate: 0, reg: 2500 },
  { code: 'ML', name: 'Meghalaya', slabs: [4, 5, 6, 7], dieselAdd: 0, evRate: 0, reg: 2500 },
  { code: 'MZ', name: 'Mizoram', slabs: [4, 5, 6, 7], dieselAdd: 0, evRate: 0, reg: 2500 },
  { code: 'NL', name: 'Nagaland', slabs: [4, 5, 6, 7], dieselAdd: 0, evRate: 0, reg: 2500 },
  { code: 'OD', name: 'Odisha', slabs: [6, 8, 10, 12], dieselAdd: 0, evRate: 0, reg: 3000 },
  { code: 'PY', name: 'Puducherry', slabs: [4, 5, 6, 8], dieselAdd: 0, evRate: 0, reg: 2500 },
  { code: 'PB', name: 'Punjab', slabs: [9, 9, 11, 11], dieselAdd: 0, evRate: 0, reg: 3500 },
  { code: 'RJ', name: 'Rajasthan', slabs: [6, 8, 10, 10], dieselAdd: 1, evRate: 0, reg: 3200 },
  { code: 'SK', name: 'Sikkim', slabs: [3, 4, 5, 6], dieselAdd: 0, evRate: 0, reg: 2500 },
  { code: 'TN', name: 'Tamil Nadu', slabs: [12, 13, 15, 20], dieselAdd: 0, evRate: 0, reg: 3500 },
  { code: 'TS', name: 'Telangana', slabs: [13, 14, 17, 18], dieselAdd: 0, evRate: 0, reg: 3500 },
  { code: 'TR', name: 'Tripura', slabs: [5, 5, 6, 7], dieselAdd: 0, evRate: 0, reg: 2500 },
  { code: 'UP', name: 'Uttar Pradesh', slabs: [8, 8, 10, 10], dieselAdd: 0, evRate: 0, reg: 3200 },
  { code: 'UK', name: 'Uttarakhand', slabs: [8, 9, 10, 10], dieselAdd: 0, evRate: 0, reg: 3000 },
  { code: 'WB', name: 'West Bengal', slabs: [7, 8, 9, 10], dieselAdd: 0, evRate: 0, reg: 3200 },
]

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
