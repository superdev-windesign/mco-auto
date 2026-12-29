import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BRANDS } from '../../data/brands'
import type { CarModel } from '../../data/cars'
import { FUEL_CHECKED, FUEL_PRICE, stateByCode } from '../../data/states'
import { Button, Chip, CloseButton, PlusIcon } from '@agenticuix/react'
import { catLink } from '../../data/articles'
import { Reads } from '../../components/Articles'
import CarPic from '../../components/CarPic'
import { Pill, RangeBox, SelectBox, TextBox } from '../../components/form'
import IconTile from '../../components/IconTile'
import { Breadcrumb, StateSelect, TableCard } from '../../components/ui'
import { useCalculatorEvent } from '../../lib/analytics'
import { defaultFuelPrice, onRoad, ownership, realMileage } from '../../lib/calc'
import { fmtDate, inr, lakh } from '../../lib/format'
import { findVariant, variants, useCars, useTitle } from '../../lib/hooks'
import { useDB } from '../../lib/store'

interface Opt {
  id: string
  mileage?: number
  fuelPrice?: number
}

const COLORS = { fuelCost: 'var(--ds-color-chart-1)', service: 'var(--ds-color-chart-2)', insurance: 'var(--ds-color-chart-3)', tyres: 'var(--ds-color-chart-4)', depreciation: 'var(--ds-color-chart-5)' }
const LABELS: Record<keyof typeof COLORS, string> = { fuelCost: 'Fuel / charging', service: 'Service', insurance: 'Insurance', tyres: 'Tyres', depreciation: 'Depreciation' }

function defaults(cars: CarModel[], slug: string | null): Opt[] {
  const c = cars.find((x) => x.slug === slug)
  if (c) {
    const vs = variants(c)
    const byFuel = c.fuels.map((f) => vs.find((v) => v.fuel === f)).filter(Boolean)
    const opts = byFuel.map((v) => ({ id: v!.id }))
    if (opts.length >= 2) return opts.slice(0, 3)
    const rival = cars.find((x) => x.slug === c.rivals[0])
    return [{ id: vs[0].id }, ...(rival ? [{ id: variants(rival)[0].id }] : [])]
  }
  const n = cars.find((x) => x.slug === 'tata-nexon')
  const ev = cars.find((x) => x.slug === 'tata-nexon-ev')
  if (!n || !ev) return [{ id: variants(cars[0])[0].id }]
  return [
    { id: (variants(n).find((v) => v.fuel === 'Petrol' && v.trans === 'Manual') ?? variants(n)[0]).id },
    { id: variants(n).find((v) => v.fuel === 'CNG')?.id ?? variants(n).slice(-1)[0].id },
    { id: variants(ev)[0].id },
  ]
}

export default function Ownership() {
  useTitle('5-year car ownership cost calculator')
  const cars = useCars()
  const code = useDB((d) => d.stateCode)
  const [sp] = useSearchParams()
  const [opts, setOpts] = useState<Opt[]>(() => defaults(cars, sp.get('car')))
  const [km, setKm] = useState(12000)
  const [years, setYears] = useState(5)
  const st = stateByCode(code)
  useCalculatorEvent('Ownership cost', [opts, km, years])

  type R = { o: Opt; car: CarModel; variant: ReturnType<typeof variants>[number]; or: ReturnType<typeof onRoad>; mileage: number; fuelPrice: number; r: ReturnType<typeof ownership> }
  const data = useMemo(
    () =>
      opts
        .map((o): R | null => {
          const fv = findVariant(cars, o.id)
          if (!fv) return null
          const { car, variant } = fv
          const or = onRoad(variant.price, variant.fuel, code)
          const mileage = o.mileage ?? realMileage(car, variant.fuel, variant)
          const fuelPrice = o.fuelPrice ?? defaultFuelPrice(variant.fuel)
          const r = ownership({ onRoad: or.total, fuel: variant.fuel, mileage, kmPerYear: km, years, fuelPrice })
          return { o, car, variant, or, mileage, fuelPrice, r }
        })
        .filter((x): x is R => x !== null),
    [opts, cars, code, km, years],
  )
  const maxTotal = Math.max(1, ...data.map((d) => d.r.total))
  const cheapest = data.length ? data.reduce((a, d) => (d.r.total < a.r.total ? d : a), data[0]) : null

  const setOpt = (i: number, patch: Partial<Opt>) => setOpts(opts.map((o, j) => (j === i ? { ...o, ...patch } : o)))

  // Break-even between first two options: extra purchase cost / running saving per km
  let breakEven = ''
  if (data.length >= 2) {
    const [a, b] = data
    const extra = b.or.total - a.or.total
    const runA = (a.r.fuelCost + a.r.service) / (km * years)
    const runB = (b.r.fuelCost + b.r.service) / (km * years)
    if (extra > 0 && runB < runA) breakEven = `${b.car.name} ${b.variant.name} costs ${inr(extra)} more on-road but saves ₹${(runA - runB).toFixed(2)} per km. It pays back after about ${Math.round(extra / (runA - runB)).toLocaleString('en-IN')} km (${(extra / (runA - runB) / km).toFixed(1)} years at your running).`
    else if (extra < 0 && runA < runB) breakEven = `${a.car.name} ${a.variant.name} costs ${inr(-extra)} more on-road but saves ₹${(runB - runA).toFixed(2)} per km. It pays back after about ${Math.round(-extra / (runB - runA)).toLocaleString('en-IN')} km.`
  }

  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Tools'], ['Ownership cost']]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">What will this car really cost you?</h1>
      <p className="mt-2 max-w-3xl text-fg-secondary">Compare up to three cars or fuel types over {years} years: fuel or charging, service, insurance, tyres and the value you lose when you sell. Change any number to match your use.</p>

      <div className="card mt-6 grid gap-6 p-5 md:grid-cols-3">
        <RangeBox label="Running per year" min={3000} max={40000} step={1000} value={km} onChange={setKm} format={(x) => `${x.toLocaleString('en-IN')} km`} />
        <div>
          <span className="label">Ownership period</span>
          <div className="flex gap-2">
            {[3, 5, 7].map((y) => <Pill key={y} on={years === y} onClick={() => setYears(y)}>{y} years</Pill>)}
          </div>
        </div>
        <StateSelect id="state-own" label="State" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {data.map((d, i) => (
          <div key={i} className="card p-4">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 text-sm font-medium text-fg-secondary">
                Option {i + 1}
                {cheapest === d && data.length > 1 && <Chip variant="compact" color="lime">Cheapest to own</Chip>}
              </p>
              {data.length > 1 && <CloseButton size="xs" aria-label={`Remove option ${i + 1}`} onClick={() => setOpts(opts.filter((_, j) => j !== i))} />}
            </div>
            <CarPic car={d.car} className="mt-2 aspect-[16/9] w-full" sizes="380px" />
            <SelectBox className="mt-3" value={d.car.slug} onChange={(e) => { const c = cars.find((x) => x.slug === e.target.value)!; setOpt(i, { id: variants(c)[0].id, mileage: undefined, fuelPrice: undefined }) }} aria-label={`Car for option ${i + 1}`}>
              {BRANDS.map((b) => (
                <optgroup key={b.slug} label={b.name}>
                  {cars.filter((c) => c.brand === b.slug && c.status !== 'upcoming').map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </optgroup>
              ))}
            </SelectBox>
            <SelectBox className="mt-3" value={d.variant.id} onChange={(e) => setOpt(i, { id: e.target.value, mileage: undefined, fuelPrice: undefined })} aria-label={`Variant for option ${i + 1}`}>
              {variants(d.car).map((v) => <option key={v.id} value={v.id}>{v.name} · {lakh(v.price)}</option>)}
            </SelectBox>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <TextBox label={<>{d.variant.fuel === 'Electric' ? 'km per kWh' : d.variant.fuel === 'CNG' ? 'km per kg' : 'Real kmpl'}</>} type="number" step="0.1" value={d.mileage} onChange={(e) => setOpt(i, { mileage: +e.target.value || 0.1 })} />
              <TextBox label={<>₹ per {d.variant.fuel === 'Electric' ? 'kWh' : d.variant.fuel === 'CNG' ? 'kg' : 'litre'}</>} type="number" step="0.01" value={d.fuelPrice} onChange={(e) => setOpt(i, { fuelPrice: +e.target.value || 0 })} />
            </div>
            <div className="mt-4 border-t border-line pt-3">
              <p className="text-sm text-fg-secondary">On-road in {st.name}: {inr(d.or.total)}</p>
              <p className="text-3xl font-semibold tabular-nums">{inr(d.r.total)}</p>
              <p className="text-sm text-fg-secondary">over {years} years, ₹{d.r.perKm.toFixed(2)} per km</p>
            </div>
          </div>
        ))}
        {data.length < 3 && (
          <div className="card grid min-h-40 content-center justify-items-center gap-3 p-5 text-center">
            <IconTile icon={PlusIcon} hue="cyan" />
            <p className="text-sm text-fg-secondary">Compare up to three options</p>
            <Button variant="secondary" onPress={() => setOpts([...opts, { id: variants(cars.find((c) => c.slug === 'maruti-brezza') ?? cars[0])[0].id }])}>Add an option</Button>
          </div>
        )}
      </div>

      {data.length > 0 && (
        <section className="card mt-8 p-5 sm:p-6">
          <h2 className="text-xl font-semibold">Where the money goes</h2>
          <div className="mt-4 grid gap-4">
            {data.map((d, i) => (
              <div key={i}>
                <p className="mb-1 text-sm font-semibold">{d.car.name} {d.variant.name}</p>
                <div className="flex h-8 gap-0.5 overflow-hidden rounded-control-sm" style={{ width: `${(d.r.total / maxTotal) * 100}%` }} role="img" aria-label={`Cost split for ${d.car.name}`}>
                  {(Object.keys(COLORS) as (keyof typeof COLORS)[]).map((k) => (
                    <div key={k} title={`${LABELS[k]}: ${inr(d.r[k])}`} style={{ width: `${(d.r[k] / d.r.total) * 100}%`, background: COLORS[k] }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            {(Object.keys(COLORS) as (keyof typeof COLORS)[]).map((k) => (
              <span key={k} className="flex items-center gap-1.5"><span className="size-3 rounded-[4px]" style={{ background: COLORS[k] }} />{LABELS[k]}</span>
            ))}
          </div>
          <div className="mt-6">
            <TableCard minWidth={560} className="!shadow-none">
              <thead>
                <tr>
                  <th>Cost head</th>
                  {data.map((d, i) => <th key={i} className="num">{d.car.name}<span className="block text-xs font-normal text-fg-secondary">{d.variant.name}</span></th>)}
                </tr>
              </thead>
              <tbody>
                {(Object.keys(COLORS) as (keyof typeof COLORS)[]).map((k) => (
                  <tr key={k}>
                    <td>{LABELS[k]}</td>
                    {data.map((d, i) => <td key={i} className="num">{inr(d.r[k])}</td>)}
                  </tr>
                ))}
                <tr>
                  <td>Resale value after {years} years</td>
                  {data.map((d, i) => <td key={i} className="num !text-status-success-text">{inr(d.r.resale)}</td>)}
                </tr>
                <tr className="is-total">
                  <td className="font-semibold">Total cost to own</td>
                  {data.map((d, i) => <td key={i} className="num font-semibold">{inr(d.r.total)}</td>)}
                </tr>
              </tbody>
            </TableCard>
          </div>
          {breakEven && <p className="mt-5 rounded-tile bg-status-success p-4 text-sm font-medium text-status-success-text">{breakEven}</p>}
          <p className="mt-4 text-sm text-fg-secondary">Assumptions: service at about 0.8% of on-road price a year plus ₹5,000 (EVs about half), insurance starting at 3.5% and falling 15% a year, one tyre set after year 4, and resale of roughly 9% depreciation a year (11% for EVs). Fuel starts at Delhi prices, checked on {fmtDate(FUEL_CHECKED)}: petrol ₹{FUEL_PRICE.Petrol.toFixed(2)}, diesel ₹{FUEL_PRICE.Diesel.toFixed(2)}, CNG ₹{FUEL_PRICE.CNG.toFixed(2)}. Change mileage and fuel price above to match your use.</p>
        </section>
      )}
      <p className="mt-6 text-sm">
        Read: <Link to="/guides/cng-vs-petrol-which-is-cheaper" className="link">CNG vs petrol</Link> and <Link to="/guides/ev-vs-petrol-5-year-cost" className="link">EV vs petrol 5-year cost</Link>
      </p>
      <Reads title="Keep the cost down" want={{ cats: ['Ownership', 'Maintenance'] }} link={catLink('blog', 'Ownership')} />
    </div>
  )
}
