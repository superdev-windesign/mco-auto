// Everything the Compare page and the comparison report show about a set of variants.
import { PiggyBankIcon, LuggageIcon, RupeeCircleIcon, ShieldStarIcon, TrophyIcon } from '@agenticuix/react'
import type { Hue, IconType } from '../components/IconTile'
import { FUEL_UNIT, type CarModel } from '../data/cars'
import { stateByCode } from '../data/states'
import { defaultFuelPrice, emi, onRoad, ownership, realMileage, type Variant } from './calc'
import { inr } from './format'
import { mcoScore } from './score'
import { claimedFor, specGroups, type SpecValue } from './specs'

export type Pick = { car: CarModel; variant: Variant }
export type Row = { label: string; values: (SpecValue | number)[]; best?: 'min' | 'max'; fmt?: (v: number) => string }
export type Section = { title: string; rows: Row[] }

export const same = (r: Row) => r.values.every((v) => String(v) === String(r.values[0]))

/** The column with the best value, or -1 when the cars tie or a value is missing. */
export function bestIdx(r: Row) {
  if (!r.best || r.values.length < 2) return -1
  const nums = r.values.map(Number)
  if (nums.some(isNaN) || same(r)) return -1
  const target = r.best === 'min' ? Math.min(...nums.filter((n) => n > 0)) : Math.max(...nums)
  return nums.filter((n) => n === target).length > 1 ? -1 : nums.indexOf(target)
}

/** Worth a "Best" mark: the best number, or a feature that another car is known to miss. */
export const isBest = (r: Row, i: number) => r.values.length > 1 && (typeof r.values[i] === 'boolean' ? r.values[i] === true && r.values.includes(false) : bestIdx(r) === i)

export const cellText = (r: Row, v: SpecValue | number) => (typeof v === 'number' && r.fmt ? r.fmt(v) : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : String(v))

export function compareCars(items: Pick[], stateCode: string) {
  const st = stateByCode(stateCode)
  const data = items.map(({ car, variant }) => {
    const o = onRoad(variant.price, variant.fuel, stateCode)
    const own = ownership({ onRoad: o.total, fuel: variant.fuel, mileage: realMileage(car, variant.fuel, variant), kmPerYear: 12000, years: 5, fuelPrice: defaultFuelPrice(variant.fuel) })
    return { car, variant, o, own, specs: specGroups(car, variant) }
  })
  type D = (typeof data)[number]

  const sections: Section[] = []
  if (data.length) {
    sections.push(
      {
        title: 'Price',
        rows: [
          { label: 'Ex-showroom', values: data.map((d) => d.variant.price * 100000), best: 'min', fmt: inr },
          { label: `On-road (${st.name})`, values: data.map((d) => d.o.total), best: 'min', fmt: inr },
          { label: 'EMI (20% down, 9%, 5 yr)', values: data.map((d) => Math.round(emi(d.o.total * 0.8, 9, 60))), best: 'min', fmt: (v) => inr(v) + '/mo' },
          { label: 'Cosmo score', values: data.map((d) => (d.car.status === 'upcoming' ? 0 : mcoScore(d.car))), best: 'max', fmt: (v) => (v ? `${v}/10` : 'Not rated yet') },
        ],
      },
      {
        title: 'Body & safety rating',
        rows: [
          { label: 'Body type', values: data.map((d) => d.specs[1].rows[0][1]) },
          { label: 'Seating', values: data.map((d) => d.variant.seats ?? d.car.seats), best: 'max', fmt: (v) => `${v} seats` },
          { label: 'NCAP rating', values: data.map((d) => d.car.ncap), best: 'max', fmt: (v) => (v ? `${v} star` : 'No rating found') },
        ],
      },
      { title: 'Mileage or range', rows: [{ label: 'Claimed', values: data.map((d) => claimedFor(d.car, d.variant)) }] },
      {
        title: '5-year ownership cost, 12,000 km a year',
        rows: [
          { label: 'Real-road figure used', values: data.map((d) => `${realMileage(d.car, d.variant.fuel, d.variant)} ${d.variant.fuel === 'Electric' ? 'km per unit' : FUEL_UNIT[d.variant.fuel]}`) },
          { label: 'Fuel / charging', values: data.map((d) => d.own.fuelCost), best: 'min', fmt: inr },
          { label: 'Service', values: data.map((d) => d.own.service), best: 'min', fmt: inr },
          { label: 'Insurance', values: data.map((d) => d.own.insurance), best: 'min', fmt: inr },
          { label: 'Tyres', values: data.map((d) => d.own.tyres), best: 'min', fmt: inr },
          { label: 'Depreciation', values: data.map((d) => d.own.depreciation), best: 'min', fmt: inr },
          { label: 'Total cost to own', values: data.map((d) => d.own.total), best: 'min', fmt: inr },
          { label: 'Cost per km', values: data.map((d) => Math.round(d.own.perKm * 10) / 10), best: 'min', fmt: (v) => `₹${v.toFixed(1)}` },
        ],
      },
    )
    const titles = [...new Set(data.flatMap((d) => d.specs.map((g) => g.title)))].filter((t) => t !== 'Price & basics')
    for (const t of titles) {
      const labels = [...new Set(data.flatMap((d) => (d.specs.find((g) => g.title === t)?.rows ?? []).map(([l]) => l)))]
      sections.push({
        title: t,
        rows: labels.map((label) => ({ label, values: data.map((d) => d.specs.find((g) => g.title === t)?.rows.find(([l]) => l === label)?.[1] ?? '—') })),
      })
    }
    // A row where nothing is known helps nobody.
    for (const s of sections) s.rows = s.rows.filter((r) => r.values.some((v) => v !== '—'))
  }

  const sized = data.every((d) => d.car.dims[3] && d.car.boot)
  const winner = (fn: (d: D) => number, mode: 'min' | 'max') => {
    const sorted = [...data].sort((a, b) => (mode === 'min' ? fn(a) - fn(b) : fn(b) - fn(a)))
    return fn(sorted[0]) === fn(sorted[1]) ? null : sorted[0]
  }
  const quick = (
    data.length >= 2
      ? [
          ['Lowest on-road price', RupeeCircleIcon, 'yellow', winner((d) => d.o.total, 'min')],
          ['Cheapest to run over 5 years', PiggyBankIcon, 'pink', winner((d) => d.own.running, 'min')],
          ['Best safety rating', ShieldStarIcon, 'lime', winner((d) => d.car.ncap, 'max')],
          ['Most space', LuggageIcon, 'orange', sized ? winner((d) => d.car.dims[3] + d.car.boot, 'max') : undefined],
          ['Highest Cosmo score', TrophyIcon, 'violet', winner((d) => mcoScore(d.car), 'max')],
        ]
      : []
  ) as [string, IconType, Hue, D | null | undefined][]

  return { state: st, data, sections: sections.filter((s) => s.rows.length), quick }
}
/** `null` is a tie; `undefined` means a size is missing for one of the cars. */
export const winnerText = (d: Pick | null | undefined) => d?.car.name ?? (d === null ? 'No clear winner' : 'Not enough data')

export type Comparison = ReturnType<typeof compareCars>
