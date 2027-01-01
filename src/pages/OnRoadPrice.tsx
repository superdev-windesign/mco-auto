import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BRANDS, brandBySlug } from '../data/brands'
import { CITIES, EV_CHECKED, STATES, stateByCode } from '../data/states'
import { ChevronRightIcon } from '@agenticuix/react'
import { catLink } from '../data/articles'
import { Reads } from '../components/Articles'
import CarPic from '../components/CarPic'
import { SelectBox } from '../components/form'
import { Breadcrumb, StateSelect, TableCard } from '../components/ui'
import { EmiCalc, OnRoadTable } from '../components/widgets'
import { useCalculatorEvent } from '../lib/analytics'
import { evTax, onRoad } from '../lib/calc'
import { fmtDate, inr, lakh } from '../lib/format'
import { variants, useCars, useTitle } from '../lib/hooks'
import { useDB } from '../lib/store'

const EV_RULES = STATES.map((s) => ({ name: s.name, ...evTax(s) }))
const NO_RULE = EV_RULES.filter((s) => !s.rule && !s.ask).map((s) => s.name)

const POPULAR = ['maruti-baleno', 'tata-nexon', 'tata-punch', 'maruti-swift', 'hyundai-creta', 'mahindra-scorpio-n', 'mahindra-thar-roxx', 'kia-seltos', 'maruti-brezza', 'toyota-innova-hycross', 'maruti-dzire', 'hyundai-venue']

export default function OnRoadPrice() {
  useTitle('On-road price calculator for every state')
  const cars = useCars()
  const code = useDB((d) => d.stateCode)
  const [sp, setSp] = useSearchParams()
  const [brand, setBrand] = useState(() => cars.find((c) => c.slug === sp.get('car'))?.brand ?? 'hyundai')
  const models = cars.filter((c) => c.brand === brand && c.status !== 'upcoming')
  const car = cars.find((c) => c.slug === sp.get('car') && c.brand === brand) ?? models[0]
  const vs = useMemo(() => (car ? variants(car) : []), [car])
  const v = vs.find((x) => x.id === sp.get('v')) ?? vs[0]
  const st = stateByCode(code)
  useCalculatorEvent('On-road price', [brand, car?.slug, v?.id, code])
  const set = (k: string, val: string) => {
    const n = new URLSearchParams(sp)
    n.set(k, val)
    if (k === 'car') n.delete('v')
    setSp(n, { replace: true })
  }
  const o = v ? onRoad(v.price, v.fuel, code) : null
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['On-road price']]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">On-road price calculator</h1>
      <p className="mt-1 max-w-3xl text-fg-secondary">Road tax is different in every state. Choose your state, brand, car and variant to see the full on-road price with each charge broken out.</p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="card grid gap-4 p-5 lg:sticky lg:top-24">
          {car && <CarPic car={car} className="aspect-[16/10] w-full" sizes="340px" />}
          <StateSelect id="state-orp" label="State or UT" />
          <SelectBox label="Brand" value={brand} onChange={(e) => { setBrand(e.target.value); const n = new URLSearchParams(sp); n.delete('car'); n.delete('v'); setSp(n, { replace: true }) }}>
            {BRANDS.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
          </SelectBox>
          <SelectBox label="Car" value={car?.slug ?? ''} onChange={(e) => set('car', e.target.value)}>
            {models.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </SelectBox>
          <SelectBox label="Variant" value={v?.id ?? ''} onChange={(e) => set('v', e.target.value)} disabled={!vs.length}>
            {vs.map((x) => <option key={x.id} value={x.id}>{`${x.name}, ${lakh(x.price)}`}</option>)}
          </SelectBox>
        </div>
        <div>
          {car && v && o ? (
            <>
              <p className="text-fg-secondary">{brandBySlug(car.brand)?.name} {car.name} {v.name}, on-road in {st.name}</p>
              <p className="mt-1 text-4xl font-semibold tabular-nums sm:text-5xl">{inr(o.total)}</p>
              <div className="mt-5">
                <OnRoadTable ex={v.price} fuel={v.fuel} />
              </div>
              <div className="card mt-6 p-5 sm:p-6">
                <h2 className="mb-5 text-xl font-semibold">EMI for this on-road price</h2>
                <EmiCalc key={v.id + code} price={o.total} />
              </div>
              <Link to={`/car/${car.slug}?v=${v.id}`} className="btn-ghost mt-5 text-sm">Open the {car.name} page</Link>
            </>
          ) : (
            <p className="text-fg-secondary">No cars available for this brand yet.</p>
          )}
        </div>
      </div>

      <section className="mt-12">
        <h2 className="h-sec">Road tax by state</h2>
        <p className="mt-1 text-fg-secondary">Indicative road tax for private cars as a percentage of ex-showroom price.</p>
        <TableCard className="mt-5" minWidth={v ? 960 : 820}>
            <thead>
              <tr>
                <th>State / UT</th>
                <th className="num">Up to ₹5 L</th>
                <th className="num">₹5–10 L</th>
                <th className="num">₹10–20 L</th>
                <th className="num">Above ₹20 L</th>
                <th className="num">Diesel extra</th>
                <th className="num">EV</th>
                {v && <th className="num">{car?.name} on-road</th>}
              </tr>
            </thead>
            <tbody>
              {STATES.map((s) => (
                <tr key={s.code} className={s.code === code ? 'is-on' : ''}>
                  <td className="font-semibold">{s.name}</td>
                  {s.slabs.map((r, i) => <td key={i} className="num">{r}%</td>)}
                  <td className="num">{s.dieselAdd ? `+${s.dieselAdd}%` : '—'}</td>
                  <td className="num">{evTax(s).rates}</td>
                  {v && <td className="num font-semibold">{inr(onRoad(v.price, v.fuel, s.code).total)}</td>}
                </tr>
              ))}
            </tbody>
        </TableCard>
        <p className="mt-3 text-sm text-fg-secondary">Simplified slabs for estimates. Actual rates depend on engine size, fuel, ownership type and local cess. Confirm with your RTO or dealer.</p>
      </section>

      <section className="mt-12">
        <h2 className="h-sec">Road tax on electric cars</h2>
        <p className="mt-1 max-w-3xl text-fg-secondary">Several states now charge EVs, and most waivers have an end date. The date you register the car counts, not the date you book it.</p>
        <TableCard className="mt-5" minWidth={820}>
          <thead>
            <tr>
              <th>State / UT</th>
              <th>Private electric car pays</th>
              <th>Until</th>
              <th>Good to know</th>
            </tr>
          </thead>
          <tbody>
            {EV_RULES.filter((s) => s.rule || s.ask).map((s) => (
              <tr key={s.name}>
                <td className="font-semibold">{s.name}</td>
                <td className="first-letter:uppercase">{s.rule ?? 'the petrol rate'}</td>
                <td className="whitespace-nowrap">{s.over ? `Ended: ${s.until}` : s.until ?? 'Not stated'}</td>
                <td className="text-fg-secondary">{s.ask ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </TableCard>
        <p className="mt-3 max-w-3xl text-sm text-fg-secondary">
          Checked on {fmtDate(EV_CHECKED)} from state bills, press reports and car price sites. We found no EV concession in {NO_RULE.slice(0, -1).join(', ')} and {NO_RULE.at(-1)}, so we use the petrol rate there. <Link to="/news/ev-road-tax-by-state-2027" className="font-medium text-accent-700 underline">Read what changed for EVs</Link>.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="h-sec">On-road prices by city</h2>
        <p className="mt-1.5 text-fg-secondary">Pick a car, then your city, for every variant's on-road price.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR.map((s) => cars.find((c) => c.slug === s)).filter(Boolean).map((c) => (
            <div key={c!.slug} className="card p-4">
              <div className="flex items-center gap-3">
                <CarPic car={c!} className="h-16 w-[104px] shrink-0" sizes="110px" />
                <div className="min-w-0">
                  <p className="truncate text-[13px] text-fg-secondary">{brandBySlug(c!.brand)?.name}</p>
                  <p className="truncate font-semibold">{c!.name}</p>
                </div>
              </div>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 border-t border-line pt-2">
                {CITIES.slice(0, 8).map((ct) => (
                  <li key={ct.slug}>
                    <Link to={`/car/${c!.slug}/price-in/${ct.slug}`} className="group flex items-center justify-between gap-2 py-1.5 text-sm transition-colors duration-200 hover:text-accent-700">
                      <span className="truncate">{ct.name}</span>
                      <ChevronRightIcon className="size-4 shrink-0 text-fg-tertiary" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <Reads title="Tax, insurance and papers" want={{ cats: ['Rules & documents', 'Finance & insurance'] }} link={catLink('blog', 'Rules & documents')} />
    </div>
  )
}
