import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BRANDS, brandBySlug } from '../data/brands'
import { CITIES, STATES, stateByCode } from '../data/states'
import { Breadcrumb, StateSelect } from '../components/ui'
import { EmiCalc, OnRoadTable } from '../components/widgets'
import { onRoad } from '../lib/calc'
import { inr, lakh } from '../lib/format'
import { variants, useCars, useTitle } from '../lib/hooks'
import { useDB } from '../lib/store'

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

      <div className="mt-6 grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="card grid h-fit gap-4 p-5">
          <label>
            <span className="label">State / UT</span>
            <StateSelect id="state-orp" />
          </label>
          <label>
            <span className="label">Brand</span>
            <select className="input" value={brand} onChange={(e) => { setBrand(e.target.value); const n = new URLSearchParams(sp); n.delete('car'); n.delete('v'); setSp(n, { replace: true }) }}>
              {BRANDS.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
            </select>
          </label>
          <label>
            <span className="label">Car</span>
            <select className="input" value={car?.slug ?? ''} onChange={(e) => set('car', e.target.value)}>
              {models.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
          <label>
            <span className="label">Variant</span>
            <select className="input" value={v?.id ?? ''} onChange={(e) => set('v', e.target.value)} disabled={!vs.length}>
              {vs.map((x) => <option key={x.id} value={x.id}>{x.name} · {lakh(x.price)}</option>)}
            </select>
          </label>
          {car && <Link to={`/car/${car.slug}${v ? `?v=${v.id}` : ''}`} className="link text-sm">Open {car.name} page →</Link>}
        </div>
        <div>
          {car && v && o ? (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-sm text-fg-secondary">{brandBySlug(car.brand)?.name} {car.name} · {v.name}</p>
                  <p className="font-display text-4xl font-semibold tabular-nums text-brand">{inr(o.total)}</p>
                  <p className="text-sm text-fg-secondary">On-road in {st.name}</p>
                </div>
              </div>
              <div className="mt-4 card p-4">
                <OnRoadTable ex={v.price} fuel={v.fuel} />
              </div>
              <details className="card mt-4 p-4">
                <summary className="cursor-pointer font-display text-lg font-semibold">EMI for this on-road price</summary>
                <div className="mt-4"><EmiCalc key={v.id + code} price={o.total} /></div>
              </details>
            </>
          ) : (
            <p className="text-fg-secondary">No cars available for this brand yet.</p>
          )}
        </div>
      </div>

      <section className="mt-12">
        <h2 className="h-sec">Road tax by state</h2>
        <p className="mt-1 text-fg-secondary">Indicative road tax for private cars as a percentage of ex-showroom price. Click a state to use it.</p>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
          <table className="tbl">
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
                <tr key={s.code} className={s.code === code ? 'bg-brand-soft/60' : ''}>
                  <td className="font-semibold">{s.name}</td>
                  {s.slabs.map((r, i) => <td key={i} className="num">{r}%</td>)}
                  <td className="num">{s.dieselAdd ? `+${s.dieselAdd}%` : '—'}</td>
                  <td className="num">{s.evRate ? `${s.evRate}%` : 'Exempt'}</td>
                  {v && <td className="num font-semibold">{inr(onRoad(v.price, v.fuel, s.code).total)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-fg-secondary">Simplified slabs for estimates. Actual rates depend on engine size, fuel, ownership type and local cess. Confirm with your RTO or dealer.</p>
      </section>

      <section className="mt-12">
        <h2 className="h-sec">On-road prices by city</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR.map((s) => cars.find((c) => c.slug === s)).filter(Boolean).map((c) => (
            <div key={c!.slug} className="card p-4">
              <p className="font-bold">{brandBySlug(c!.brand)?.name} {c!.name}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {CITIES.slice(0, 10).map((ct) => (
                  <Link key={ct.slug} to={`/car/${c!.slug}/price-in/${ct.slug}`} className="chip !min-h-8 text-xs">{ct.name}</Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
