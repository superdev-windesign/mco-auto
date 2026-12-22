import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BRANDS, brandBySlug } from '../data/brands'
import { BODY_LABEL, type Body, type Fuel } from '../data/cars'
import { Breadcrumb, CarCard, Empty } from '../components/ui'
import { lakh } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'
import { mcoScore } from '../lib/score'
import { matchesQuery, saveSearch, useUser } from '../lib/store'

const FUELS: Fuel[] = ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid']
const BODIES = Object.keys(BODY_LABEL).filter((b) => b !== 'pickup') as Body[]
const SORTS: [string, string][] = [
  ['popular', 'Most popular'],
  ['score', 'MCO score'],
  ['price-asc', 'Price: low to high'],
  ['price-desc', 'Price: high to low'],
  ['mileage', 'Best mileage'],
  ['newest', 'Newest launches'],
]

function describe(p: URLSearchParams) {
  const parts: string[] = []
  const brand = p.get('brand')
  if (brand) parts.push(brand.split(',').map((b) => brandBySlug(b)?.name ?? b).join(' / '))
  const body = p.get('body')
  if (body) parts.push(body.split(',').map((b) => BODY_LABEL[b as Body] ?? b).join(' / '))
  else parts.push('cars')
  const fuel = p.get('fuel')
  if (fuel) parts.push(`(${fuel.replace(/,/g, ', ')})`)
  const max = p.get('max')
  const min = p.get('min')
  if (min && max) parts.push(`₹${min}–${max} lakh`)
  else if (max) parts.push(`under ₹${max} lakh`)
  else if (min) parts.push(`above ₹${min} lakh`)
  if (p.get('q')) parts.push(`matching "${p.get('q')}"`)
  return parts.join(' ')
}

export default function Cars() {
  const cars = useCars()
  const user = useUser()
  const [p, setP] = useSearchParams()
  const [panel, setPanel] = useState(false)
  const [saved, setSaved] = useState(false)
  const status = p.get('status') || ''
  const sort = p.get('sort') || 'popular'
  const title = status === 'new' ? 'Just launched cars' : status === 'upcoming' ? 'Upcoming cars' : 'New cars'
  useTitle(title)

  const set = (k: string, v: string | null) => {
    const n = new URLSearchParams(p)
    if (v) n.set(k, v)
    else n.delete(k)
    setP(n, { replace: true })
    setSaved(false)
  }
  const toggleIn = (k: string, v: string) => {
    const cur = (p.get(k) || '').split(',').filter(Boolean)
    set(k, (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join(',') || null)
  }
  const has = (k: string, v: string) => (p.get(k) || '').split(',').includes(v)

  const list = useMemo(() => {
    const q = p.toString()
    let l = cars.filter((c) => matchesQuery(c, q))
    if (status) l = l.filter((c) => c.status === status)
    else if (!p.get('q')) l = l.filter((c) => c.status !== 'upcoming')
    if (p.get('safety') === '5') l = l.filter((c) => c.ncap === 5)
    const eff = (c: (typeof cars)[number]) => {
      const f = c.fuels[0]
      return f === 'Electric' ? (c.mileage.Electric ?? 0) / 20 : Math.max(...Object.entries(c.mileage).filter(([k]) => k !== 'Electric').map(([, v]) => v ?? 0))
    }
    const pop = (c: (typeof cars)[number]) => (c.owner?.reports ?? 0) + (c.status === 'new' ? 200 : 0)
    const sorters: Record<string, (a: (typeof cars)[number], b: (typeof cars)[number]) => number> = {
      popular: (a, b) => pop(b) - pop(a),
      score: (a, b) => mcoScore(b) - mcoScore(a),
      'price-asc': (a, b) => a.price[0] - b.price[0],
      'price-desc': (a, b) => b.price[0] - a.price[0],
      mileage: (a, b) => eff(b) - eff(a),
      newest: (a, b) => b.launched.localeCompare(a.launched),
    }
    return [...l].sort(sorters[sort] ?? sorters.popular)
  }, [cars, p, status, sort])

  const activeCount = ['brand', 'fuel', 'body', 'trans', 'seats', 'min', 'max', 'safety', 'q'].filter((k) => p.get(k)).length

  const Filters = (
    <div className="grid gap-6">
      <div>
        <p className="label">Budget (₹ lakh)</p>
        <div className="grid grid-cols-2 gap-2">
          <input className="input" type="number" min={0} placeholder="Min" value={p.get('min') || ''} onChange={(e) => set('min', e.target.value)} aria-label="Minimum budget in lakh" />
          <input className="input" type="number" min={0} placeholder="Max" value={p.get('max') || ''} onChange={(e) => set('max', e.target.value)} aria-label="Maximum budget in lakh" />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[5, 8, 10, 15, 20, 30, 50].map((m) => (
            <button key={m} type="button" className={`chip !min-h-8 text-xs ${p.get('max') === String(m) && !p.get('min') ? 'chip-on' : ''}`} onClick={() => { const n = new URLSearchParams(p); n.delete('min'); n.set('max', String(m)); setP(n, { replace: true }) }}>
              Under {m}L
            </button>
          ))}
        </div>
      </div>
      <fieldset>
        <legend className="label">Fuel</legend>
        <div className="flex flex-wrap gap-2">
          {FUELS.map((f) => (
            <button key={f} type="button" className={`chip ${has('fuel', f) ? 'chip-on' : ''}`} aria-pressed={has('fuel', f)} onClick={() => toggleIn('fuel', f)}>{f}</button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">Body type</legend>
        <div className="flex flex-wrap gap-2">
          {BODIES.map((b) => (
            <button key={b} type="button" className={`chip ${has('body', b) ? 'chip-on' : ''}`} aria-pressed={has('body', b)} onClick={() => toggleIn('body', b)}>{BODY_LABEL[b]}</button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">Transmission</legend>
        <div className="flex flex-wrap gap-2">
          {[['auto', 'Automatic'], ['manual', 'Manual']].map(([v, l]) => (
            <button key={v} type="button" className={`chip ${p.get('trans') === v ? 'chip-on' : ''}`} onClick={() => set('trans', p.get('trans') === v ? null : v)}>{l}</button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">Seats & safety</legend>
        <div className="flex flex-wrap gap-2">
          {[['5', '5+ seats'], ['7', '7+ seats']].map(([v, l]) => (
            <button key={v} type="button" className={`chip ${p.get('seats') === v ? 'chip-on' : ''}`} onClick={() => set('seats', p.get('seats') === v ? null : v)}>{l}</button>
          ))}
          <button type="button" className={`chip ${p.get('safety') === '5' ? 'chip-on' : ''}`} onClick={() => set('safety', p.get('safety') === '5' ? null : '5')}>5-star NCAP</button>
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">Brand</legend>
        <div className="grid max-h-64 gap-1 overflow-y-auto pr-1">
          {BRANDS.map((b) => (
            <label key={b.slug} className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-1 hover:bg-paper">
              <input type="checkbox" checked={has('brand', b.slug)} onChange={() => toggleIn('brand', b.slug)} />
              <span className="text-sm">{b.name}</span>
              <span className="ml-auto text-xs text-fg-secondary">{cars.filter((c) => c.brand === b.slug).length}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )

  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], [title]]} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
          <p className="mt-1 text-fg-secondary">
            {list.length} {list.length === 1 ? 'model' : 'models'} · {describe(p)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1 rounded-xl bg-paper p-1" role="group" aria-label="Launch status">
            {[['', 'All'], ['new', 'Just launched'], ['upcoming', 'Upcoming']].map(([v, l]) => (
              <button key={v} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${status === v ? 'bg-white shadow' : 'text-fg-secondary'}`} onClick={() => set('status', v || null)}>{l}</button>
            ))}
          </div>
          <select className="input !w-auto" value={sort} onChange={(e) => set('sort', e.target.value)} aria-label="Sort">
            {SORTS.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button className="btn-ghost !min-h-10 text-sm lg:hidden" onClick={() => setPanel(!panel)} aria-expanded={panel}>
          Filters{activeCount ? ` (${activeCount})` : ''}
        </button>
        {p.get('q') && <span className="tag !py-1.5">Search: {p.get('q')} <button className="ml-1" onClick={() => set('q', null)} aria-label="Clear search">✕</button></span>}
        {activeCount > 0 && <button className="text-sm font-semibold text-brand hover:underline" onClick={() => setP(new URLSearchParams(status ? { status } : {}), { replace: true })}>Clear all</button>}
        <div className="ml-auto">
          {user ? (
            <button
              className="btn-ghost !min-h-10 text-sm"
              disabled={saved}
              onClick={() => {
                const max = Number(p.get('max') || 0) || undefined
                saveSearch(describe(p).replace(/^./, (c) => c.toUpperCase()), p.toString(), max)
                setSaved(true)
              }}
            >
              {saved ? 'Saved · alerts on' : 'Save search & get alerts'}
            </button>
          ) : (
            <Link to="/login" className="btn-ghost !min-h-10 text-sm">Sign in to save this search</Link>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className={`${panel ? 'block' : 'hidden'} card h-fit p-4 lg:sticky lg:top-28 lg:block`} aria-label="Filters">
          {Filters}
        </aside>
        <div>
          {list.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((c) => (
                <CarCard key={c.slug} car={c} />
              ))}
            </div>
          ) : (
            <Empty title="No cars match these filters">
              Try a wider budget or fewer filters. Cheapest car in our catalogue starts at {lakh(Math.min(...cars.map((c) => c.price[0])))}.
            </Empty>
          )}
        </div>
      </div>
    </div>
  )
}
