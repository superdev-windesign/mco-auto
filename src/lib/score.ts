import type { CarModel, Fuel } from '../data/cars'

/** Efficiency normalised to 0..1 within each fuel type. */
function effScore(c: CarModel) {
  const f = c.fuels.includes('Electric') ? 'Electric' : c.fuels.includes('Hybrid') ? 'Hybrid' : c.fuels.includes('CNG') ? 'CNG' : c.fuels[0]
  const v = c.mileage[f] ?? 0
  const ref: Record<Fuel, [number, number]> = { Petrol: [9, 25], Diesel: [11, 24], CNG: [22, 34], Electric: [200, 650], Hybrid: [15, 28] }
  const [lo, hi] = ref[f]
  return Math.max(0, Math.min(1, (v - lo) / (hi - lo)))
}

export function safetyScore(c: CarModel) {
  return Math.min(1, (c.ncap ? c.ncap / 5 : 0.45) * 0.7 + (Math.min(c.airbags, 7) / 7) * 0.3)
}

export function spaceScore(c: CarModel) {
  return Math.min(1, ((c.dims[3] - 2000) / 1000) * 0.5 + (Math.min(c.boot, 600) / 600) * 0.3 + (Math.min(c.seats, 7) / 7) * 0.2)
}

function valueScore(c: CarModel) {
  // More car (size + safety) for less money
  return Math.max(0, Math.min(1, ((spaceScore(c) + safetyScore(c)) / 2) * 1.4 - Math.log10(c.price[0]) * 0.35))
}

export function ownerScore(c: CarModel) {
  return c.owner ? Math.min(1, c.owner.reports / 300) : 0
}

/** MCO score out of 10 for ranking lists. */
export function mcoScore(c: CarModel) {
  const s = safetyScore(c) * 0.32 + effScore(c) * 0.22 + spaceScore(c) * 0.18 + valueScore(c) * 0.18 + ownerScore(c) * 0.1
  return Math.round((5 + s * 5) * 10) / 10
}

export { effScore, valueScore }
