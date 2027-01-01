import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BRANDS, brandBySlug } from '../data/brands'
import { BODY_LABEL, type Body, type Fuel } from '../data/cars'
import { BellIcon, Button, CloseButton, SlidersIcon } from '@agenticuix/react'
import { heroImage } from '../components/CarPic'
import { Pill, Segments, SelectBox, TextBox, Tick } from '../components/form'
import { BrandLogo, Breadcrumb, CarCard, Empty } from '../components/ui'
import { lakh } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'
import { mcoScore } from '../lib/score'
import { track, useOnChange } from '../lib/analytics'
import { matchesQuery, saveSearch, useUser } from '../lib/store'

const FUELS: Fuel[] = ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid']
const BODIES = Object.keys(BODY_LABEL).filter((b) => b !== 'pickup') as Body[]
const SORTS: [string, string][] = [
  ['popular', 'Recommended'],
  ['score', 'Cosmo score'],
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

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="label">{label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  )
}

const PAGE = 24

export default function Cars() {
  const cars = useCars()
  const user = useUser()
  const [p, setP] = useSearchParams()
  const [shown, setShown] = useState(PAGE)
  const query = p.toString()
  useEffect(() => setShown(PAGE), [query])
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
    const pop = (c: (typeof cars)[number]) => (c.owner?.reports ?? 0) + (c.status === 'new' ? 200 : 0) + (heroImage(c.slug) ? 1 : 0)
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

  // Once the visitor has stopped changing filters for a moment, so a typed budget counts once.
  const filters = ['brand', 'fuel', 'body', 'trans', 'seats', 'min', 'max', 'safety'].filter((k) => p.get(k)).map((k) => `${k}:${p.get(k)}`).join(' ')
  useOnChange(() => {
    if (!filters) return
    const wait = setTimeout(() => track('filter_cars', { filters: filters.slice(0, 100), results: list.length }), 1500)
    return () => clearTimeout(wait)
  }, [filters])

  const activeCount = ['brand', 'fuel', 'body', 'trans', 'seats', 'min', 'max', 'safety', 'q'].filter((k) => p.get(k)).length

  const Filters = (
    <div className="grid gap-6">
      <div>
        <p className="label">Budget in lakh</p>
        <div className="grid grid-cols-2 gap-2">
          <TextBox type="number" min={0} placeholder="Min" value={p.get('min') || ''} onChange={(e) => set('min', e.target.value)} aria-label="Minimum budget in lakh" />
          <TextBox type="number" min={0} placeholder="Max" value={p.get('max') || ''} onChange={(e) => set('max', e.target.value)} aria-label="Maximum budget in lakh" />
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {[8, 10, 15, 20, 30, 50].map((m) => (
            <Pill key={m} on={p.get('max') === String(m) && !p.get('min')} onClick={() => { const n = new URLSearchParams(p); n.delete('min'); n.set('max', String(m)); setP(n, { replace: true }) }}>
              Under ₹{m} L
            </Pill>
          ))}
        </div>
      </div>
      <Group label="Fuel">
        {FUELS.map((f) => (
          <Pill key={f} on={has('fuel', f)} onClick={() => toggleIn('fuel', f)}>{f}</Pill>
        ))}
      </Group>
      <Group label="Body type">
        {BODIES.map((b) => (
          <Pill key={b} on={has('body', b)} onClick={() => toggleIn('body', b)}>{BODY_LABEL[b]}</Pill>
        ))}
      </Group>
      <Group label="Gearbox">
        {[['auto', 'Automatic'], ['manual', 'Manual']].map(([v, l]) => (
          <Pill key={v} on={p.get('trans') === v} onClick={() => set('trans', p.get('trans') === v ? null : v)}>{l}</Pill>
        ))}
      </Group>
      <Group label="Seats and safety">
        {[['5', '5+ seats'], ['7', '7+ seats']].map(([v, l]) => (
          <Pill key={v} on={p.get('seats') === v} onClick={() => set('seats', p.get('seats') === v ? null : v)}>{l}</Pill>
        ))}
        <Pill on={p.get('safety') === '5'} onClick={() => set('safety', p.get('safety') === '5' ? null : '5')}>5-star NCAP</Pill>
      </Group>
      <div role="group" aria-label="Brand">
        <p className="label">Brand</p>
        <div className="-mx-2 grid max-h-80 overflow-y-auto">
          {BRANDS.map((b) => (
            <div key={b.slug} className="flex min-h-11 items-center gap-2 rounded-control-md px-2 transition-colors duration-200 hover:bg-sunken">
              <Tick checked={has('brand', b.slug)} onChange={() => toggleIn('brand', b.slug)} className="min-w-0 flex-1">
                <span className="flex items-center gap-2.5">
                  <BrandLogo slug={b.slug} size={28} className="!border-transparent !bg-transparent" />
                  <span className="truncate">{b.name}</span>
                </span>
              </Tick>
              <span className="text-sm text-fg-secondary tabular-nums">{cars.filter((c) => c.brand === b.slug).length}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], [title]]} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
          <p className="mt-2 text-fg-secondary">
            {list.length} {list.length === 1 ? 'car' : 'cars'}{describe(p) === 'cars' ? (status === 'upcoming' ? ' with expected prices and launch dates' : ' with prices, mileage and safety ratings') : ` for: ${describe(p)}`}
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <Segments label="Launch status" value={status} onChange={(v) => set('status', v || null)} options={[['', 'All'], ['new', 'Just launched'], ['upcoming', 'Upcoming']]} />
          <SelectBox className="!w-full sm:!w-52" value={sort} onChange={(e) => set('sort', e.target.value)} aria-label="Sort">
            {SORTS.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </SelectBox>
          {user ? (
            <Button
              variant="secondary"
              leadingIcon={BellIcon}
              isDisabled={saved}
              onPress={() => {
                const max = Number(p.get('max') || 0) || undefined
                saveSearch(describe(p).replace(/^./, (c) => c.toUpperCase()), p.toString(), max)
                setSaved(true)
              }}
            >
              {saved ? 'Saved, alerts on' : 'Save search and get alerts'}
            </Button>
          ) : (
            <Link to="/login" className="btn-ghost hidden text-sm lg:inline-flex">Sign in to save search</Link>
          )}
        </div>
      </div>

      <div className={`mt-5 flex flex-wrap items-center gap-2 ${activeCount || p.get('q') ? '' : 'lg:hidden'}`}>
        <span className="lg:hidden">
          <Button variant="secondary" leadingIcon={SlidersIcon} onPress={() => setPanel(!panel)} aria-expanded={panel}>
            {`Filters${activeCount ? ` (${activeCount})` : ''}`}
          </Button>
        </span>
        {!user && <Link to="/login" className="btn-ghost text-sm lg:hidden">Sign in to save search</Link>}
        {p.get('q') && (
          <span className="inline-flex items-center gap-1 rounded-control-sm border border-line-field bg-surface py-1 pl-3 pr-1 text-sm font-medium">
            Search: {p.get('q')}
            <CloseButton size="xs" onClick={() => set('q', null)} aria-label="Clear search" />
          </span>
        )}
        {activeCount > 0 && <Button variant="ghost" onPress={() => setP(new URLSearchParams(status ? { status } : {}), { replace: true })}>Clear all filters</Button>}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[288px_minmax(0,1fr)]">
        <aside className={`${panel ? 'block' : 'hidden'} card h-fit p-5 lg:block`} aria-label="Filters">
          {Filters}
        </aside>
        <div>
          {list.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {list.slice(0, shown).map((c) => (
                <CarCard key={c.slug} car={c} />
              ))}
            </div>
          ) : (
            <Empty title="No cars match these filters">
              Try a wider budget or fewer filters. Cheapest car in our catalogue starts at {lakh(Math.min(...cars.map((c) => c.price[0])))}.
            </Empty>
          )}
          {list.length > shown && (
            <div className="mt-6 flex flex-col items-center gap-2">
              <Button variant="secondary" onPress={() => setShown((n) => n + PAGE)}>{`Show ${Math.min(PAGE, list.length - shown)} more cars`}</Button>
              <p className="text-sm text-fg-secondary tabular-nums">{shown} of {list.length} shown</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
