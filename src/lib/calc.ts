import type { CarModel, Fuel, Trans } from '../data/cars'
import { stateByCode, FUEL_PRICE } from '../data/states'

export interface Variant {
  id: string
  model: string
  name: string
  trim: number // index in the model's `trims`, low to high
  fuel: Fuel
  trans: Trans
  price: number // lakh
  seats?: number
  claimed?: number
  battery?: number
  awd?: boolean
}

const kebab = (s: string) => s.toLowerCase().replace(/\+/g, ' plus ').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

const cache = new WeakMap<CarModel, Variant[]>()

/** The real variants of a model, cheapest first. A car added without a variant list gets its first and last price only. */
export function variantsOf(m: CarModel): Variant[] {
  const known = cache.get(m)
  if (known) return known
  const rows = m.variants?.length
    ? m.variants
    : [
        { name: m.price[0] === m.price[1] ? m.trims[0] : 'Base variant', fuel: m.fuels[0], trans: m.trans[0], price: m.price[0], trim: 0 },
        ...(m.price[0] === m.price[1] ? [] : [{ name: 'Top variant', fuel: m.fuels[m.fuels.length - 1], trans: m.trans[m.trans.length - 1], price: m.price[1], trim: m.trims.length - 1 }]),
      ]
  const used = new Set<string>()
  const out = [...rows]
    .sort((a, b) => a.price - b.price)
    .map((r) => {
      let id = `${m.slug}--${kebab(r.name)}`
      if (used.has(id)) id += `-${kebab(`${r.fuel} ${r.trans}`)}`
      while (used.has(id)) id += '-2'
      used.add(id)
      return { ...r, id, model: m.slug }
    })
  cache.set(m, out)
  return out
}

/** Every seat layout a model is sold with. */
export const seatsOf = (m: CarModel) => (m.seatOptions?.length ? m.seatOptions : [m.seats])

/** "5 seats", "6 or 7 seats", "10 to 17 seats". */
export const seatLabel = (m: CarModel) => {
  const s = seatsOf(m)
  return s.length > 2 ? `${s[0]} to ${s[s.length - 1]} seats` : `${s.join(' or ')} seats`
}

// ---------- On-road price ----------
export interface OnRoad {
  ex: number
  roadTax: number
  taxRate: number
  reg: number
  insurance: number
  tcs: number
  fastag: number
  local: number
  localLabel?: string
  total: number
}

export function onRoad(exLakh: number, fuel: Fuel, stateCode: string): OnRoad {
  const st = stateByCode(stateCode)
  const ex = Math.round(exLakh * 100000)
  const L = ex / 100000
  let rate = L <= 5 ? st.slabs[0] : L <= 10 ? st.slabs[1] : L <= 20 ? st.slabs[2] : st.slabs[3]
  if (fuel === 'Diesel') rate += st.dieselAdd
  if (fuel === 'Electric') rate = st.evRate
  const roadTax = Math.round((ex * rate) / 100)
  const insurance = Math.round(ex * (L < 10 ? 0.045 : L < 25 ? 0.04 : L < 60 ? 0.035 : 0.03))
  const tcs = ex > 1000000 ? Math.round(ex * 0.01) : 0
  const fastag = 500
  const local = st.local?.amount ?? 0
  const total = ex + roadTax + st.reg + insurance + tcs + fastag + local
  return { ex, roadTax, taxRate: rate, reg: st.reg, insurance, tcs, fastag, local, localLabel: st.local?.label, total }
}

// ---------- EMI ----------
export function emi(principal: number, annualRate: number, months: number) {
  if (principal <= 0 || months <= 0) return 0
  const r = annualRate / 12 / 100
  if (r === 0) return principal / months
  const f = (1 + r) ** months
  return (principal * r * f) / (f - 1)
}

// ---------- 5-year ownership cost ----------
export interface OwnershipInput {
  onRoad: number
  fuel: Fuel
  mileage: number // kmpl / km/kg; for EV, km per kWh
  kmPerYear: number
  years: number
  fuelPrice: number // ₹ per litre / kg / kWh
}

export function ownership(i: OwnershipInput) {
  const km = i.kmPerYear * i.years
  const fuelCost = Math.round((km / Math.max(i.mileage, 0.1)) * i.fuelPrice)
  const ev = i.fuel === 'Electric'
  const servicePerYear = Math.round((ev ? 0.004 : 0.008) * i.onRoad + (ev ? 2500 : 5000))
  const service = servicePerYear * i.years
  let ins = 0
  let insYear = i.onRoad * 0.035
  for (let y = 0; y < i.years; y++) {
    ins += insYear
    insYear *= 0.85
  }
  const tyres = i.years >= 4 ? Math.round(Math.max(16000, i.onRoad * 0.015)) : 0
  const resalePct = Math.max(0.25, 1 - (ev ? 0.11 : 0.09) * i.years - 0.05)
  const depreciation = Math.round(i.onRoad * (1 - resalePct))
  const running = fuelCost + service + Math.round(ins) + tyres
  return {
    fuelCost,
    service,
    insurance: Math.round(ins),
    tyres,
    depreciation,
    resale: Math.round(i.onRoad * resalePct),
    running,
    total: running + depreciation,
    perKm: (running + depreciation) / Math.max(km, 1),
  }
}

/**
 * Real-world efficiency for the running-cost sums: our own road estimate when we have one, else 78% of the claimed figure.
 * Without a claimed figure it is a cautious number for that kind of car, and the pages say which number they used.
 */
export function realMileage(m: CarModel, fuel: Fuel, v?: Variant | null) {
  if (fuel === 'Electric') {
    const range = v?.claimed ? v.claimed * 0.75 : m.owner && m.fuels[0] === 'Electric' ? (m.owner.city + m.owner.highway) / 2 : (m.mileage.Electric ?? 0) * 0.75
    const battery = (v?.claimed && v.battery) || m.battery || Math.max(0, ...(m.engine.match(/[\d.]+/g) ?? []).map(Number).filter((n) => n >= 8 && n < 250))
    return range && battery ? Math.round((range / battery) * 10) / 10 : 6 // km per kWh
  }
  if (!v?.claimed && m.owner && m.fuels[0] === fuel) return m.owner.city
  const claimed = v?.claimed ?? m.mileage[fuel]
  if (claimed) return Math.round(claimed * 0.78 * 10) / 10
  return m.price[0] >= 100 ? 7 : m.price[0] >= 40 ? 9 : 11
}

/** What we expect on Indian city roads: km per litre or kg, or km on a full charge for an EV. */
export function roadFigure(m: CarModel, fuel: Fuel) {
  if (m.owner && m.fuels[0] === fuel) return m.owner.city
  if (!m.mileage[fuel]) return null
  return fuel === 'Electric' ? Math.round((m.mileage.Electric! * 0.75) / 5) * 5 : realMileage(m, fuel)
}

export const defaultFuelPrice = (f: Fuel) => FUEL_PRICE[f]
