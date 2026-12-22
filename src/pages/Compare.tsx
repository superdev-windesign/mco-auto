import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BRANDS, brandBySlug } from '../data/brands'
import { FUEL_UNIT, type CarModel } from '../data/cars'
import { salesFor, SALES_MONTHS } from '../data/sales'
import { stateByCode } from '../data/states'
import CarPic from '../components/CarPic'
import CarArt from '../components/CarArt'
import { Breadcrumb, Check, StateSelect } from '../components/ui'
import { emi, onRoad, ownership, realMileage, defaultFuelPrice, type Variant } from '../lib/calc'
import { inr, lakh, num } from '../lib/format'
import { findVariant, variants, useCars, useTitle } from '../lib/hooks'
import { mcoScore } from '../lib/score'
import { specGroups, type SpecValue } from '../lib/specs'
import { update, useDB } from '../lib/store'

export const POPULAR_PAIRS: [string, string][] = [
  ['hyundai-creta', 'kia-seltos'], ['tata-punch', 'hyundai-exter'], ['tata-nexon', 'maruti-brezza'], ['maruti-swift', 'maruti-baleno'],
  ['maruti-baleno', 'hyundai-i20'], ['hyundai-venue', 'kia-sonet'], ['maruti-fronx', 'maruti-brezza'], ['maruti-dzire', 'hyundai-aura'],
  ['mahindra-scorpio-n', 'mahindra-xuv700'], ['mahindra-thar', 'maruti-jimny'], ['maruti-grand-vitara', 'toyota-hyryder'], ['maruti-ertiga', 'kia-carens'],
  ['tata-sierra', 'hyundai-creta'], ['tata-nexon', 'hyundai-venue'], ['tata-punch', 'hyundai-venue'], ['mahindra-xuv-3xo', 'hyundai-creta'],
  ['tata-curvv', 'hyundai-creta'], ['tata-nexon', 'skoda-kylaq'], ['tata-punch', 'renault-kiger'], ['tata-punch', 'maruti-fronx'],
  ['mahindra-xuv-3xo', 'kia-sonet'], ['tata-curvv', 'kia-seltos'], ['skoda-kushaq', 'volkswagen-taigun'], ['hyundai-verna', 'volkswagen-virtus'],
  ['skoda-slavia', 'volkswagen-virtus'], ['honda-city', 'hyundai-verna'], ['tata-nexon-ev', 'mg-windsor-ev'], ['tata-curvv-ev', 'mahindra-be-6'],
  ['mahindra-be-6', 'hyundai-creta-electric'], ['tata-harrier', 'mahindra-xuv700'], ['tata-safari', 'mahindra-xuv700'], ['toyota-innova-hycross', 'kia-carens'],
  ['mahindra-thar-roxx', 'mahindra-scorpio-n'], ['bmw-x1', 'mercedes-benz-gla'], ['bmw-3-series', 'mercedes-benz-c-class'], ['honda-elevate', 'hyundai-creta'],
]

/** Pick a representative mid-range variant of a model. */
function midVariant(c: CarModel): Variant | undefined {
  const vs = variants(c).filter((v) => v.fuel === c.fuels[0])
  return vs[Math.floor((vs.length - 1) / 2)] ?? variants(c)[0]
}

function Picker({ onPick, onCancel }: { onPick: (id: string) => void; onCancel?: () => void }) {
  const cars = useCars()
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const models = cars.filter((c) => c.brand === brand && c.status !== 'upcoming')
  const car = cars.find((c) => c.slug === model)
  return (
    <div className="grid gap-2">
      <select className="input" value={brand} onChange={(e) => { setBrand(e.target.value); setModel('') }} aria-label="Select brand">
        <option value="">Select brand</option>
        {BRANDS.filter((b) => cars.some((c) => c.brand === b.slug && c.status !== 'upcoming')).map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
      </select>
      <select className="input" value={model} disabled={!brand} onChange={(e) => setModel(e.target.value)} aria-label="Select model">
        <option value="">Select model</option>
        {models.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
      </select>
      <select className="input" disabled={!car} value="" onChange={(e) => e.target.value && onPick(e.target.value)} aria-label="Select variant">
        <option value="">Select variant</option>
        {car && variants(car).map((v) => <option key={v.id} value={v.id}>{v.name} · {lakh(v.price)}</option>)}
      </select>
      {onCancel && <button className="text-sm font-semibold text-fg-secondary hover:text-ink" onClick={onCancel}>← Back</button>}
    </div>
  )
}

type Row = { label: string; values: (SpecValue | number)[]; best?: 'min' | 'max'; fmt?: (v: number) => string }

export default function Compare() {
  const cars = useCars()
  const code = useDB((d) => d.stateCode)
  const { pair } = useParams()
  const [sp, setSp] = useSearchParams()
  const nav = useNavigate()
  const [hideCommon, setHideCommon] = useState(false)
  const [highlight, setHighlight] = useState(true)
  const [adding, setAdding] = useState(false)
  const [copied, setCopied] = useState(false)

  // Resolve initial ids from /compare/a-vs-b or ?v=
  const ids = useMemo(() => {
    if (pair) {
      const [a, b] = pair.split('-vs-')
      return [a, b].map((s) => cars.find((c) => c.slug === s)).filter(Boolean).map((c) => midVariant(c!)?.id).filter(Boolean) as string[]
    }
    return (sp.get('v') || '').split(',').filter(Boolean).slice(0, 4)
  }, [pair, sp, cars])

  const items = ids.map((id) => findVariant(cars, id)).filter(Boolean) as { car: CarModel; variant: Variant }[]
  const names = items.map((i) => i.car.name)
  useTitle(items.length >= 2 ? `${names.join(' vs ')}: price, specs, mileage comparison` : 'Compare cars')

  useEffect(() => {
    // Keep the compare tray in sync with what is on screen
    if (!pair && ids.length) update((d) => void (d.compare = ids))
  }, [ids.join(','), pair]) // eslint-disable-line react-hooks/exhaustive-deps

  const setIds = (next: string[]) => {
    nav(`/compare?v=${next.join(',')}`, { replace: !!sp.get('v') })
  }

  const month = SALES_MONTHS[0]
  const sales = useMemo(() => salesFor(cars, month), [cars, month])

  const st = stateByCode(code)
  const data = items.map(({ car, variant }) => {
    const o = onRoad(variant.price, variant.fuel, code)
    const own = ownership({ onRoad: o.total, fuel: variant.fuel, mileage: realMileage(car, variant.fuel), kmPerYear: 12000, years: 5, fuelPrice: defaultFuelPrice(variant.fuel) })
    return { car, variant, o, own, specs: specGroups(car, variant), units: sales.find((s) => s.slug === car.slug)?.units ?? 0 }
  })

  const sections: { title: string; rows: Row[] }[] = []
  if (data.length) {
    sections.push({
      title: 'Price & basics',
      rows: [
        { label: 'Ex-showroom', values: data.map((d) => d.variant.price * 100000), best: 'min', fmt: inr },
        { label: `On-road (${st.name})`, values: data.map((d) => d.o.total), best: 'min', fmt: inr },
        { label: 'EMI (20% down, 9%, 5 yr)', values: data.map((d) => Math.round(emi(d.o.total * 0.8, 9, 60))), best: 'min', fmt: (v) => inr(v) + '/mo' },
        { label: 'MCO score', values: data.map((d) => mcoScore(d.car)), best: 'max', fmt: (v) => `${v}/10` },
        { label: `Sales, last month`, values: data.map((d) => d.units), best: 'max', fmt: (v) => (v ? num(v) + ' units' : '—') },
      ],
    })
    sections.push({
      title: 'Mileage',
      rows: [
        { label: 'Claimed', values: data.map((d) => `${d.car.mileage[d.variant.fuel]} ${FUEL_UNIT[d.variant.fuel]}`) },
        { label: 'Owners: city', values: data.map((d) => (d.car.owner && d.car.fuels[0] === d.variant.fuel ? `${d.car.owner.city} ${FUEL_UNIT[d.variant.fuel]}` : '—')) },
        { label: 'Owners: highway', values: data.map((d) => (d.car.owner && d.car.fuels[0] === d.variant.fuel ? `${d.car.owner.highway} ${FUEL_UNIT[d.variant.fuel]}` : '—')) },
      ],
    })
    sections.push({
      title: '5-year ownership cost (12,000 km/yr)',
      rows: [
        { label: 'Fuel / charging', values: data.map((d) => d.own.fuelCost), best: 'min', fmt: inr },
        { label: 'Service', values: data.map((d) => d.own.service), best: 'min', fmt: inr },
        { label: 'Insurance', values: data.map((d) => d.own.insurance), best: 'min', fmt: inr },
        { label: 'Depreciation', values: data.map((d) => d.own.depreciation), best: 'min', fmt: inr },
        { label: 'Total cost to own', values: data.map((d) => d.own.total), best: 'min', fmt: inr },
        { label: 'Cost per km', values: data.map((d) => Math.round(d.own.perKm * 10) / 10), best: 'min', fmt: (v) => `₹${v.toFixed(1)}` },
      ],
    })
    const titles = data[0].specs.map((g) => g.title).filter((t) => t !== 'Price & basics')
    for (const t of titles) {
      const groupRows = data[0].specs.find((g) => g.title === t)!.rows
      sections.push({
        title: t,
        rows: groupRows.map(([label], i) => ({ label, values: data.map((d) => d.specs.find((g) => g.title === t)?.rows[i]?.[1] ?? '—') })),
      })
    }
    sections.splice(1, 0, {
      title: 'Body & safety rating',
      rows: [
        { label: 'Body type', values: data.map((d) => d.specs[1].rows[0][1]) },
        { label: 'Seating', values: data.map((d) => d.car.seats), best: 'max', fmt: (v) => `${v} seats` },
        { label: 'NCAP rating', values: data.map((d) => d.car.ncap), best: 'max', fmt: (v) => (v ? `${v} star` : 'Not tested') },
      ],
    })
  }

  const same = (r: Row) => r.values.every((v) => String(v) === String(r.values[0]))
  const bestIdx = (r: Row) => {
    if (!r.best || data.length < 2) return -1
    const nums = r.values.map(Number)
    if (nums.some(isNaN) || same(r)) return -1
    const target = r.best === 'min' ? Math.min(...nums.filter((n) => n > 0)) : Math.max(...nums)
    return nums.indexOf(target)
  }
  const cellBest = (r: Row, i: number) => {
    if (!highlight || data.length < 2) return false
    if (typeof r.values[i] === 'boolean') return r.values[i] === true && !same(r)
    return bestIdx(r) === i
  }

  const pick = (fn: (d: (typeof data)[number]) => number, mode: 'min' | 'max') => {
    if (data.length < 2) return null
    const sorted = [...data].sort((a, b) => (mode === 'min' ? fn(a) - fn(b) : fn(b) - fn(a)))
    return sorted[0]
  }
  const quick = data.length >= 2
    ? [
        ['Lowest on-road price', pick((d) => d.o.total, 'min')],
        ['Cheapest to run (5 yr)', pick((d) => d.own.running, 'min')],
        ['Best safety rating', pick((d) => d.car.ncap * 10 + d.car.airbags, 'max')],
        ['Most space', pick((d) => d.car.dims[3] + d.car.boot, 'max')],
        ['Highest MCO score', pick((d) => mcoScore(d.car), 'max')],
      ] as [string, (typeof data)[number] | null][]
    : []

  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Compare', '/compare'], ...(items.length >= 2 ? [[names.join(' vs ')] as [string]] : [])]} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">{items.length >= 2 ? names.join(' vs ') : 'Compare cars'}</h1>
          <p className="mt-1 text-fg-secondary">Put 2 to 4 cars or variants side by side: exact prices, on-road estimates, specs, features, real mileage and 5-year ownership cost.</p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <label className="w-64">
            <span className="label">State for on-road price</span>
            <StateSelect id="state-compare" />
          </label>
          {items.length >= 2 && (
            <button
              className="btn-ghost"
              onClick={async () => {
                try {
                  const url = window.location.href.split('#')[0] + `#/compare?v=${items.map((i) => i.variant.id).join(',')}`
                  await navigator.clipboard.writeText(url)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1800)
                } catch {
                  /* blocked */
                }
              }}
            >
              {copied ? 'Link copied' : 'Copy link'}
            </button>
          )}
        </div>
      </div>

      {/* Slots */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {items.map(({ car, variant }, i) => (
          <div key={variant.id} className="card relative p-3">
            <button className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-paper text-sm hover:bg-line" aria-label={`Remove ${car.name}`} onClick={() => setIds(items.filter((_, j) => j !== i).map((x) => x.variant.id))}>✕</button>
            <CarPic car={car} prefer="cutout" className="mb-2 aspect-[16/10] w-full" />
            <p className="text-xs font-semibold uppercase text-fg-secondary">{brandBySlug(car.brand)?.name}</p>
            <Link to={`/car/${car.slug}`} className="font-bold hover:text-brand">{car.name}</Link>
            <select
              className="input mt-2 !min-h-10 text-sm"
              value={variant.id}
              onChange={(e) => setIds(items.map((x, j) => (j === i ? e.target.value : x.variant.id)))}
              aria-label={`Variant of ${car.name}`}
            >
              {variants(car).map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
            <p className="mt-2 font-display text-lg font-semibold tabular-nums">{lakh(variant.price)}</p>
          </div>
        ))}
        {items.length < 4 && (
          <div className="card grid place-items-center border-dashed p-3">
            {adding || items.length < 2 ? (
              <div className="w-full">
                <p className="mb-2 text-sm font-semibold">{items.length < 2 ? `Add car ${items.length + 1}` : 'Add another car'}</p>
                <Picker onPick={(id) => { setIds([...items.map((x) => x.variant.id), id]); setAdding(false) }} onCancel={items.length >= 2 ? () => setAdding(false) : undefined} />
              </div>
            ) : (
              <button className="btn-ghost" onClick={() => setAdding(true)}>+ Add car</button>
            )}
          </div>
        )}
      </div>
      {items.length < 2 && <p className="mt-3 text-sm text-fg-secondary">Select at least two cars or variants to see the comparison.</p>}

      {data.length >= 2 && (
        <>
          <div className="text-fg mt-8 rounded-3xl border border-accent-100 bg-accent-50 p-5 sm:p-6">
            <h2 className="text-xl font-semibold">Quick take</h2>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {quick.map(([k, d]) => (
                <div key={k} className="rounded-2xl bg-surface p-3">
                  <dt className="text-xs text-fg-secondary">{k}</dt>
                  <dd className="mt-0.5 font-bold">{d?.car.name}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-fg-secondary">Higher sales show what buyers prefer, not which car is better. Test-drive your top two before deciding.</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-4">
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={hideCommon} onChange={(e) => setHideCommon(e.target.checked)} /> Hide common rows
            </label>
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={highlight} onChange={(e) => setHighlight(e.target.checked)} /> Highlight differences
            </label>
          </div>

          <div className="mt-4 overflow-x-auto rounded-surface border border-line lg:overflow-visible">
            <table className="tbl min-w-[640px]">
              <thead className="sticky top-0 z-10 shadow-[0_1px_0_var(--color-line)] lg:top-[100px]">
                <tr>
                  <th className="w-[26%]">Spec</th>
                  {data.map((d) => (
                    <th key={d.variant.id} className="!bg-surface">
                      <CarPic car={d.car} prefer="cutout" className="mb-1 aspect-[16/9] w-full max-w-[160px]" />
                      {d.car.name}
                      <span className="block text-xs font-normal text-fg-secondary">{d.variant.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              {sections.map((s) => {
                const rows = s.rows.filter((r) => !(hideCommon && same(r)))
                if (!rows.length) return null
                return (
                  <tbody key={s.title}>
                    <tr>
                      <td colSpan={data.length + 1} className="bg-sunken font-semibold text-fg">{s.title}</td>
                    </tr>
                    {rows.map((r) => (
                      <tr key={s.title + r.label} className={highlight && !same(r) ? 'bg-brand-soft/30' : ''}>
                        <td className="text-fg-secondary">{r.label}</td>
                        {r.values.map((v, i) => (
                          <td key={i} className={`${cellBest(r, i) ? 'bg-status-success/50 font-semibold text-good' : ''} tabular-nums transition-colors duration-200`}>
                            {typeof v === 'boolean' ? <Check on={v} /> : typeof v === 'number' && r.fmt ? r.fmt(v) : String(v)}
                            {cellBest(r, i) && typeof v !== 'boolean' && <span className="ml-1.5 rounded-chip bg-surface px-1 text-[10px] font-medium text-good">Best</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                )
              })}
            </table>
          </div>
          <p className="mt-2 text-xs text-fg-secondary">Green marks the best value in a row. Prices are indicative ex-showroom; on-road figures are estimates for {st.name}.</p>
        </>
      )}

      <section className="mt-12">
        <h2 className="h-sec mb-5">Popular comparisons</h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_PAIRS.map(([a, b]) => {
            const A = cars.find((c) => c.slug === a)
            const B = cars.find((c) => c.slug === b)
            if (!A || !B) return null
            return (
              <Link key={a + b} to={`/compare/${a}-vs-${b}`} className="card flex items-center justify-between gap-2 p-3 hover:border-ink">
                <span className="font-semibold">{A.name} <span className="text-brand">vs</span> {B.name}</span>
                <span className="text-xs text-fg-secondary tabular-nums">{lakh(A.price[0])} / {lakh(B.price[0])}</span>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
