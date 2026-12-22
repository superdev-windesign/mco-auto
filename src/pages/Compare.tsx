import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  Button,
  CarIcon,
  CheckIcon,
  Chip,
  CloseButton,
  CopyIcon,
  LuggageIcon,
  PiggyBankIcon,
  PlusIcon,
  RupeeCircleIcon,
  ShieldStarIcon,
  TrophyIcon,
} from '@agenticuix/react'
import { BRANDS, brandBySlug } from '../data/brands'
import { FUEL_UNIT, type CarModel } from '../data/cars'
import { stateByCode } from '../data/states'
import CarPic from '../components/CarPic'
import { SelectBox, Tick } from '../components/form'
import PairGrid from '../components/PairGrid'
import IconTile, { type Hue, type IconType } from '../components/IconTile'
import { Breadcrumb, Check, StateSelect } from '../components/ui'
import { emi, onRoad, ownership, realMileage, defaultFuelPrice, type Variant } from '../lib/calc'
import { inr, lakh } from '../lib/format'
import { findVariant, variants, useCars, useTitle } from '../lib/hooks'
import { mcoScore } from '../lib/score'
import { claimedFor, specGroups, type SpecValue } from '../lib/specs'
import { update, useDB } from '../lib/store'

export const POPULAR_PAIRS: [string, string][] = [
  ['hyundai-creta', 'kia-seltos'], ['tata-punch', 'maruti-fronx'], ['tata-nexon', 'maruti-brezza'], ['maruti-swift', 'maruti-baleno'],
  ['maruti-baleno', 'hyundai-i20'], ['hyundai-venue', 'kia-sonet'], ['maruti-fronx', 'maruti-brezza'], ['maruti-dzire', 'hyundai-aura'],
  ['mahindra-scorpio-n', 'mahindra-xuv700'], ['mahindra-thar', 'maruti-jimny'], ['maruti-grand-vitara', 'toyota-hyryder'], ['maruti-ertiga', 'kia-carens-clavis'],
  ['tata-sierra', 'hyundai-creta'], ['tata-nexon', 'hyundai-venue'], ['tata-punch', 'hyundai-venue'], ['mahindra-xuv-3xo', 'hyundai-creta'],
  ['tata-curvv', 'hyundai-creta'], ['tata-nexon', 'skoda-kylaq'], ['tata-punch', 'renault-kiger'], ['tata-punch', 'hyundai-exter'],
  ['mahindra-xuv-3xo', 'kia-sonet'], ['tata-curvv', 'kia-seltos'], ['skoda-kushaq', 'volkswagen-taigun'], ['hyundai-verna', 'volkswagen-virtus'],
  ['skoda-slavia', 'volkswagen-virtus'], ['honda-city', 'hyundai-verna'], ['tata-nexon-ev', 'mg-windsor-ev'], ['tata-curvv-ev', 'mahindra-be-6'],
  ['honda-alpha', 'hyundai-creta-electric'], ['tata-harrier', 'mahindra-xuv700'], ['tata-safari', 'mahindra-xuv700'], ['toyota-innova-hycross', 'kia-carens-clavis'],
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
    <div className="grid gap-2.5">
      <SelectBox value={brand} onChange={(e) => { setBrand(e.target.value); setModel('') }} aria-label="Select brand">
        <option value="">Select brand</option>
        {BRANDS.filter((b) => cars.some((c) => c.brand === b.slug && c.status !== 'upcoming')).map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
      </SelectBox>
      <SelectBox value={model} disabled={!brand} onChange={(e) => setModel(e.target.value)} aria-label="Select model">
        <option value="">Select model</option>
        {models.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
      </SelectBox>
      <SelectBox disabled={!car} value="" onChange={(e) => e.target.value && onPick(e.target.value)} aria-label="Select variant">
        <option value="">Select variant</option>
        {car && variants(car).map((v) => <option key={v.id} value={v.id}>{`${v.name}, ${lakh(v.price)}`}</option>)}
      </SelectBox>
      {onCancel && <Button variant="ghost" size="sm" onPress={onCancel}>Cancel</Button>}
    </div>
  )
}

type Row = { label: string; values: (SpecValue | number)[]; best?: 'min' | 'max'; fmt?: (v: number) => string }

export default function Compare() {
  const cars = useCars()
  const code = useDB((d) => d.stateCode)
  const { pair } = useParams()
  const [sp] = useSearchParams()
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

  const st = stateByCode(code)
  const data = items.map(({ car, variant }) => {
    const o = onRoad(variant.price, variant.fuel, code)
    const own = ownership({ onRoad: o.total, fuel: variant.fuel, mileage: realMileage(car, variant.fuel, variant), kmPerYear: 12000, years: 5, fuelPrice: defaultFuelPrice(variant.fuel) })
    return { car, variant, o, own, specs: specGroups(car, variant) }
  })

  const sections: { title: string; rows: Row[] }[] = []
  if (data.length) {
    sections.push({
      title: 'Price',
      rows: [
        { label: 'Ex-showroom', values: data.map((d) => d.variant.price * 100000), best: 'min', fmt: inr },
        { label: `On-road (${st.name})`, values: data.map((d) => d.o.total), best: 'min', fmt: inr },
        { label: 'EMI (20% down, 9%, 5 yr)', values: data.map((d) => Math.round(emi(d.o.total * 0.8, 9, 60))), best: 'min', fmt: (v) => inr(v) + '/mo' },
        { label: 'Cosmo score', values: data.map((d) => (d.car.status === 'upcoming' ? 0 : mcoScore(d.car))), best: 'max', fmt: (v) => (v ? `${v}/10` : 'Not rated yet') },
      ],
    })
    sections.push({
      title: 'Mileage or range',
      rows: [
        { label: 'Claimed', values: data.map((d) => claimedFor(d.car, d.variant)) },
      ],
    })
    sections.push({
      title: '5-year ownership cost, 12,000 km a year',
      rows: [
        { label: 'Real-road figure used', values: data.map((d) => `${realMileage(d.car, d.variant.fuel, d.variant)} ${d.variant.fuel === 'Electric' ? 'km per unit' : FUEL_UNIT[d.variant.fuel]}`) },
        { label: 'Fuel / charging', values: data.map((d) => d.own.fuelCost), best: 'min', fmt: inr },
        { label: 'Service', values: data.map((d) => d.own.service), best: 'min', fmt: inr },
        { label: 'Insurance', values: data.map((d) => d.own.insurance), best: 'min', fmt: inr },
        { label: 'Depreciation', values: data.map((d) => d.own.depreciation), best: 'min', fmt: inr },
        { label: 'Total cost to own', values: data.map((d) => d.own.total), best: 'min', fmt: inr },
        { label: 'Cost per km', values: data.map((d) => Math.round(d.own.perKm * 10) / 10), best: 'min', fmt: (v) => `₹${v.toFixed(1)}` },
      ],
    })
    const titles = [...new Set(data.flatMap((d) => d.specs.map((g) => g.title)))].filter((t) => t !== 'Price & basics')
    for (const t of titles) {
      const labels = [...new Set(data.flatMap((d) => (d.specs.find((g) => g.title === t)?.rows ?? []).map(([l]) => l)))]
      sections.push({
        title: t,
        rows: labels.map((label) => ({ label, values: data.map((d) => d.specs.find((g) => g.title === t)?.rows.find(([l]) => l === label)?.[1] ?? '—') })),
      })
    }
    sections.splice(1, 0, {
      title: 'Body & safety rating',
      rows: [
        { label: 'Body type', values: data.map((d) => d.specs[1].rows[0][1]) },
        { label: 'Seating', values: data.map((d) => d.variant.seats ?? d.car.seats), best: 'max', fmt: (v) => `${v} seats` },
        { label: 'NCAP rating', values: data.map((d) => d.car.ncap), best: 'max', fmt: (v) => (v ? `${v} star` : 'No rating found') },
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
    return fn(sorted[0]) === fn(sorted[1]) ? null : sorted[0]
  }
  const quick = data.length >= 2
    ? [
        ['Lowest on-road price', RupeeCircleIcon, 'yellow', pick((d) => d.o.total, 'min')],
        ['Cheapest to run over 5 years', PiggyBankIcon, 'pink', pick((d) => d.own.running, 'min')],
        ['Best safety rating', ShieldStarIcon, 'lime', pick((d) => d.car.ncap, 'max')],
        ['Most space', LuggageIcon, 'orange', pick((d) => d.car.dims[3] + d.car.boot, 'max')],
        ['Highest Cosmo score', TrophyIcon, 'violet', pick((d) => mcoScore(d.car), 'max')],
      ] as [string, IconType, Hue, (typeof data)[number] | null][]
    : []

  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Compare', '/compare'], ...(items.length >= 2 ? [[names.join(' vs ')] as [string]] : [])]} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold sm:text-4xl">{items.length >= 2 ? names.join(' vs ') : 'Compare cars'}</h1>
          <p className="mt-2 max-w-2xl text-balance text-fg-secondary">See prices, specs, features and five-year cost of 2 to 4 cars side by side.</p>
        </div>
        <div className="flex w-full flex-wrap items-end gap-2 sm:w-auto">
          <StateSelect id="state-compare" label="State for on-road price" className="!w-full sm:!w-60" />
          {items.length >= 2 && (
            <Button
              variant="secondary"
              leadingIcon={copied ? CheckIcon : CopyIcon}
              onPress={async () => {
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
            </Button>
          )}
        </div>
      </div>

      {/* Slots */}
      <div className={`mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 ${items.length < 2 ? '' : items.length === 2 ? 'lg:grid-cols-[1fr_1fr_280px]' : 'lg:grid-cols-4'}`}>
        {items.map(({ car, variant }, i) => (
          <div key={variant.id} className="card relative p-1.5">
            <div className="absolute right-3.5 top-3.5 z-10">
              <CloseButton size="sm" className="!bg-surface" aria-label={`Remove ${car.name}`} onClick={() => setIds(items.filter((_, j) => j !== i).map((x) => x.variant.id))} />
            </div>
            <CarPic car={car} sizes="(min-width: 1024px) 480px, 92vw" className="aspect-[16/9] w-full" />
            <div className="p-3">
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[13px] text-fg-secondary">{brandBySlug(car.brand)?.name}</p>
                  <Link to={`/car/${car.slug}`} className="block truncate text-lg font-semibold transition-colors duration-200 hover:text-accent-700">{car.name}</Link>
                </div>
                <p className="shrink-0 text-lg font-semibold tabular-nums">{lakh(variant.price)}</p>
              </div>
              <SelectBox
                className="mt-3"
                value={variant.id}
                onChange={(e) => setIds(items.map((x, j) => (j === i ? e.target.value : x.variant.id)))}
                aria-label={`Variant of ${car.name}`}
              >
                {variants(car).map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
              </SelectBox>
            </div>
          </div>
        ))}
        {items.length < 2
          ? Array.from({ length: 2 - items.length }, (_, i) => items.length + i + 1).map((n) => (
              <div key={`slot-${n}`} className="card p-1.5">
                <div className="well grid aspect-[16/9] w-full place-items-center rounded-tile">
                  <span className="grid justify-items-center gap-3">
                    <IconTile icon={CarIcon} hue={n === 1 ? 'cyan' : 'lime'} size="lg" />
                    <span className="font-semibold">{n === 1 ? 'First car' : 'Second car'}</span>
                  </span>
                </div>
                <div className="p-3">
                  <Picker onPick={(id) => setIds([...items.map((x) => x.variant.id), id])} />
                </div>
              </div>
            ))
          : items.length < 4 && (
              <div className="card grid content-center p-5">
                {adding ? (
                  <div className="w-full">
                    <p className="mb-3 font-semibold">Add another car</p>
                    <Picker onPick={(id) => { setIds([...items.map((x) => x.variant.id), id]); setAdding(false) }} onCancel={() => setAdding(false)} />
                  </div>
                ) : (
                  <div className="grid justify-items-center gap-3 text-center">
                    <IconTile icon={PlusIcon} hue="cyan" />
                    <p className="text-sm text-fg-secondary">Compare up to 4 cars</p>
                    <Button variant="secondary" onPress={() => setAdding(true)}>Add a car</Button>
                  </div>
                )}
              </div>
            )}
      </div>

      {data.length >= 2 && (
        <>
          <section className="mt-10">
            <h2 className="text-2xl font-semibold">Quick take</h2>
            <ul className="card mt-4 grid divide-y divide-line sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
              {quick.map(([k, icon, hue, d]) => (
                <li key={k} className="flex items-center gap-3 p-4 lg:flex-col lg:items-start lg:p-5">
                  <IconTile icon={icon} hue={hue} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm text-fg-secondary">{k}</p>
                    <p className="mt-0.5 font-semibold">{d?.car.name ?? 'No clear winner'}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-fg-secondary">Based on the variants picked above. Test-drive your top two before deciding.</p>
          </section>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <h2 className="text-2xl font-semibold">Full comparison</h2>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <Tick checked={hideCommon} onChange={setHideCommon}>Hide common rows</Tick>
              <Tick checked={highlight} onChange={setHighlight}>Mark the best value</Tick>
            </div>
          </div>

          <div className="card mt-4 max-lg:overflow-x-auto lg:overflow-clip">
            <table className={`bui-table compare-table table-fixed ${data.length > 2 ? 'min-w-[760px]' : ''}`}>
              <thead className="lg:sticky lg:top-16 lg:z-10">
                <tr>
                  <th className={data.length > 2 ? 'w-[22%]' : 'w-[31%] sm:w-[26%]'}>
                    <span className="max-sm:sr-only">Specification</span>
                  </th>
                  {data.map((d) => (
                    <th key={d.variant.id}>
                      <CarPic car={d.car} bare sizes="320px" className={`mb-2 w-full ${data.length > 2 ? 'h-24' : 'h-20 sm:h-36'}`} />
                      <span className="block text-base font-semibold">{d.car.name}</span>
                      <span className="mt-0.5 block text-[13px] font-normal text-fg-secondary">{d.variant.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              {sections.map((s) => {
                const rows = s.rows.filter((r) => !(hideCommon && same(r)))
                if (!rows.length) return null
                return (
                  <tbody key={s.title}>
                    <tr className="is-group">
                      <th colSpan={data.length + 1} scope="colgroup">{s.title}</th>
                    </tr>
                    {rows.map((r) => (
                      <tr key={s.title + r.label}>
                        <td className="is-label">{r.label}</td>
                        {r.values.map((v, i) => {
                          const best = cellBest(r, i)
                          return (
                            <td key={i} className={`break-words tabular-nums ${best ? 'is-best' : ''}`}>
                              {typeof v === 'boolean' ? (
                                <Check on={v} />
                              ) : (
                                <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                                  {typeof v === 'number' && r.fmt ? r.fmt(v) : String(v)}
                                  {best && <Chip variant="compact" color="lime">Best</Chip>}
                                </span>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                )
              })}
            </table>
          </div>
          <p className="mt-3 text-sm text-fg-secondary">Prices are indicative ex-showroom figures; on-road figures are estimates for {st.name}. A dash means we could not confirm it. “Some variants” means the car offers it, so ask the dealer from which variant.</p>
        </>
      )}

      <section className="mt-14">
        <h2 className="h-sec mb-5">Popular comparisons</h2>
        <PairGrid pairs={POPULAR_PAIRS} first={12} more />
      </section>
    </div>
  )
}
