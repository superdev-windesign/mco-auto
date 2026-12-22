import type { CarModel, Fuel, Trans } from '../data/cars'
import { stateByCode, FUEL_PRICE } from '../data/states'

export interface Variant {
  id: string
  model: string
  name: string
  trim: string
  tier: number // 0..1
  fuel: Fuel
  trans: Trans
  price: number // lakh
}

const kebab = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

const AUTO_ADD: Record<Trans, number> = { Manual: 0, AMT: 0.55, CVT: 1.3, DCT: 1.45, Automatic: 1.4 }

export function variantsOf(m: CarModel): Variant[] {
  const n = m.trims.length
  const hasManual = m.trans.includes('Manual')
  const out: (Omit<Variant, 'price'> & { raw: number })[] = []
  for (const fuel of m.fuels) {
    let trans: Trans[]
    let from = 0
    let to = n - 1
    if (fuel === 'Electric') trans = ['Automatic']
    else if (fuel === 'Hybrid') {
      trans = [m.trans.find((t) => t === 'CVT' || t === 'Automatic') ?? 'Automatic']
      from = Math.max(0, n - 2)
    } else if (fuel === 'CNG') {
      trans = m.trans.includes('AMT') ? ['Manual', 'AMT'] : ['Manual']
      to = Math.min(n - 1, 2)
    } else {
      trans = m.trans.filter((t) => !(fuel === 'Diesel' && t === 'CVT') && !(m.fuels.includes('Hybrid') && t === 'CVT'))
      if (fuel === 'Diesel' && n > 2) from = 1
      if (!trans.length) trans = ['Automatic']
    }
    for (let i = from; i <= to; i++) {
      for (const t of trans) {
        if (t !== 'Manual' && hasManual && i === 0 && n > 2 && fuel !== 'Electric') continue
        if (t === 'Manual' && i === n - 1 && n > 3 && fuel === 'Petrol' && m.trans.some((x) => x !== 'Manual' && x !== 'AMT')) continue
        const fuelAdd = fuel === 'Diesel' ? 1.3 : fuel === 'CNG' ? 0.95 : fuel === 'Hybrid' ? (m.price[1] - m.price[0]) * 0.3 : 0
        const tier = n === 1 ? 1 : i / (n - 1)
        const r = i * ((m.price[1] - m.price[0]) / Math.max(1, n)) + fuelAdd + (hasManual ? AUTO_ADD[t] : 0)
        const name = `${m.trims[i]} ${fuel === 'Petrol' && m.fuels.length === 1 ? '' : fuel + ' '}${t === 'Manual' && fuel !== 'Electric' ? 'MT' : t === 'Automatic' ? 'AT' : t}`.replace(/\s+/g, ' ').trim()
        out.push({ id: `${m.slug}--${kebab(m.trims[i] + '-' + fuel + '-' + t)}`, model: m.slug, name, trim: m.trims[i], tier, fuel, trans: t, raw: r })
      }
    }
  }
  if (!out.length) return []
  const lo = Math.min(...out.map((v) => v.raw))
  const hi = Math.max(...out.map((v) => v.raw))
  return out
    .map(({ raw: r, ...v }) => ({
      ...v,
      price: Math.round((m.price[0] + (hi === lo ? 0 : ((r - lo) / (hi - lo)) * (m.price[1] - m.price[0]))) * 100) / 100,
    }))
    .sort((a, b) => a.price - b.price)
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

/** Real-world efficiency used by calculators: owner average when known, else 78% of claimed. */
export function realMileage(m: CarModel, fuel: Fuel) {
  if (fuel === 'Electric') {
    const range = m.owner && m.fuels[0] === 'Electric' ? (m.owner.city + m.owner.highway) / 2 : (m.mileage.Electric ?? 300) * 0.75
    const battery = parseFloat(m.engine) || 40
    return Math.round((range / battery) * 10) / 10 // km per kWh
  }
  const claimed = m.mileage[fuel] ?? 15
  if (m.owner && m.fuels[0] === fuel) return m.owner.city
  return Math.round(claimed * 0.78 * 10) / 10
}

/** What we expect on Indian city roads: km per litre or kg, or km on a full charge for an EV. */
export function roadFigure(m: CarModel, fuel: Fuel) {
  if (m.owner && m.fuels[0] === fuel) return m.owner.city
  if (!m.mileage[fuel]) return null
  return fuel === 'Electric' ? Math.round((m.mileage.Electric! * 0.75) / 5) * 5 : realMileage(m, fuel)
}

export const defaultFuelPrice = (f: Fuel) => FUEL_PRICE[f]
