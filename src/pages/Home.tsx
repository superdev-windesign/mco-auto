import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BRANDS, brandBySlug } from '../data/brands'
import { BODY_LABEL, type Body, type Fuel } from '../data/cars'
import { salesFor, SALES_MONTHS } from '../data/sales'
import { stateByCode } from '../data/states'
import CarArt from '../components/CarArt'
import { BrandBadge, CarCard, SectionHead } from '../components/ui'
import { emi, onRoad } from '../lib/calc'
import { fmtDate, inr, lakh, monthLabel, num } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'
import { useT } from '../lib/i18n'
import { matchesQuery, useDB } from '../lib/store'
import { POPULAR_PAIRS } from './Compare'
import { BEST_LISTS } from '../data/guides'

const BUDGETS: [string, number, number][] = [
  ['Under ₹5 L', 0, 5],
  ['₹5–8 L', 5, 8],
  ['₹8–12 L', 8, 12],
  ['₹12–16 L', 12, 16],
  ['₹16–25 L', 16, 25],
  ['₹25–50 L', 25, 50],
  ['₹50 L+', 50, 0],
]
const FUELS: Fuel[] = ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid']
const BODIES: Body[] = ['hatchback', 'sedan', 'compact-suv', 'suv', 'muv']

const HERO_CARS = ['hyundai-creta', 'tata-nexon', 'mahindra-thar-roxx', 'maruti-e-vitara']

function Hero() {
  const t = useT()
  const cars = useCars()
  const code = useDB((d) => d.stateCode)
  const nav = useNavigate()
  const [fuel, setFuel] = useState<Fuel[]>([])
  const [budget, setBudget] = useState<[number, number]>([0, 0])
  const [maxSlider, setMaxSlider] = useState(0)
  const [brand, setBrand] = useState('')
  const [body, setBody] = useState('')
  const [idx, setIdx] = useState(0)
  const [colour, setColour] = useState(0)

  const query = useMemo(() => {
    const p = new URLSearchParams()
    if (fuel.length) p.set('fuel', fuel.join(','))
    if (budget[0]) p.set('min', String(budget[0]))
    const max = maxSlider || budget[1]
    if (max) p.set('max', String(max))
    if (brand) p.set('brand', brand)
    if (body) p.set('body', body)
    return p.toString()
  }, [fuel, budget, maxSlider, brand, body])
  const matches = useMemo(() => cars.filter((c) => c.status !== 'upcoming' && matchesQuery(c, query)), [cars, query])

  const hero = cars.find((c) => c.slug === HERO_CARS[idx % HERO_CARS.length]) ?? cars[0]
  useEffect(() => setColour(0), [idx])
  const ex = hero.price[0]
  const or = onRoad(ex, hero.fuels[0], code)
  const monthly = emi(or.total * 0.8, 9, 60)

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white" id="finder">
        <div className="absolute inset-y-0 right-0 hidden w-[46%] bg-brand lg:block" style={{ clipPath: 'polygon(14% 0,100% 0,100% 100%,0 100%)' }} aria-hidden />
        <div className="wrap relative grid gap-8 py-10 lg:grid-cols-[1.05fr_1fr] lg:py-14">
          <div className="rise">
            <h1 className="text-[34px] font-black leading-[1.05] sm:text-[48px]">
              Sahi car, sahi on-road price.
            </h1>
            <p className="mt-3 max-w-xl text-[17px] text-white/75">
              Variant-wise prices for {cars.length}+ cars, road tax for all 36 states and UTs, real owner mileage and honest comparisons. Start with your budget.
            </p>
            <div className="mt-6 rounded-2xl bg-white p-4 text-ink shadow-2xl sm:p-5">
              <p className="mb-3 font-display text-lg font-extrabold">{t('Find your car')}</p>
              <div className="grid gap-4">
                <div>
                  <p className="label">{t('Budget')}</p>
                  <div className="flex flex-wrap gap-2">
                    {BUDGETS.map(([l, a, b]) => {
                      const on = budget[0] === a && budget[1] === b
                      return (
                        <button key={l} type="button" className={`chip ${on ? 'chip-on' : ''}`} onClick={() => { setBudget(on ? [0, 0] : [a, b]); setMaxSlider(0) }} aria-pressed={on}>
                          {l}
                        </button>
                      )
                    })}
                  </div>
                  <label className="mt-3 block">
                    <span className="flex justify-between text-sm text-muted">
                      <span>Or set a maximum</span>
                      <span className="font-semibold tabular-nums text-ink">{maxSlider ? `up to ${lakh(maxSlider)}` : 'Any'}</span>
                    </span>
                    <input type="range" min={0} max={300} step={1} value={maxSlider} onChange={(e) => { setMaxSlider(+e.target.value); setBudget([0, 0]) }} aria-label="Maximum budget in lakh" />
                  </label>
                </div>
                <div>
                  <p className="label">{t('Fuel')}</p>
                  <div className="flex flex-wrap gap-2">
                    {FUELS.map((f) => {
                      const on = fuel.includes(f)
                      return (
                        <button key={f} type="button" className={`chip ${on ? 'chip-on' : ''}`} aria-pressed={on} onClick={() => setFuel(on ? fuel.filter((x) => x !== f) : [...fuel, f])}>
                          {f === 'Electric' ? 'EV' : f}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label>
                    <span className="label">{t('Brand')}</span>
                    <select className="input" value={brand} onChange={(e) => setBrand(e.target.value)}>
                      <option value="">All brands</option>
                      {BRANDS.map((b) => (
                        <option key={b.slug} value={b.slug}>{b.name}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className="label">{t('Body type')}</span>
                    <select className="input" value={body} onChange={(e) => setBody(e.target.value)}>
                      <option value="">Any body type</option>
                      {Object.entries(BODY_LABEL).filter(([k]) => k !== 'pickup').map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button className="btn-primary flex-1 sm:flex-none" onClick={() => nav(`/cars?${query}`)}>
                    {t('Show cars')} ({matches.length})
                  </button>
                  <Link to="/tools/car-match" className="text-sm font-semibold text-ink-2 underline-offset-2 hover:underline">
                    Not sure? Take the 1-minute Car Match quiz
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="relative flex flex-col justify-center">
            <div className="relative">
              <CarArt body={hero.body} color={hero.colours[colour]?.[1]} className="relative z-10 mx-auto w-full max-w-[560px] drop-shadow-2xl" label={`${hero.name} illustration`} />
              <div className="absolute inset-x-6 bottom-3 h-1.5 rounded-full bg-white/25" aria-hidden />
            </div>
            <div className="relative z-10 mx-auto -mt-2 w-full max-w-[460px] rounded-2xl bg-white p-4 text-ink shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted">{brandBySlug(hero.brand)?.name}</p>
                  <Link to={`/car/${hero.slug}`} className="font-display text-xl font-extrabold hover:text-brand">{hero.name}</Link>
                </div>
                <div className="flex gap-1.5" role="group" aria-label="Colour">
                  {hero.colours.slice(0, 5).map(([n, c], i) => (
                    <button key={n} title={n} aria-label={n} onClick={() => setColour(i)} className={`h-6 w-6 rounded-full border-2 ${i === colour ? 'border-ink' : 'border-white ring-1 ring-line'}`} style={{ background: c }} />
                  ))}
                </div>
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3 text-sm">
                <div>
                  <dt className="text-muted">Ex-showroom</dt>
                  <dd className="font-bold tabular-nums">{lakh(ex)}</dd>
                </div>
                <div>
                  <dt className="text-muted">On-road, {stateByCode(code).code}</dt>
                  <dd className="font-bold tabular-nums text-brand">{lakh(or.total / 100000)}</dd>
                </div>
                <div>
                  <dt className="text-muted">EMI from</dt>
                  <dd className="font-bold tabular-nums">{inr(monthly)}/mo</dd>
                </div>
              </dl>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-xs text-muted">Base variant · 20% down · 9% for 5 yr</p>
                <div className="flex gap-1">
                  <button className="grid h-9 w-9 place-items-center rounded-full border border-line hover:border-ink" onClick={() => setIdx((idx + HERO_CARS.length - 1) % HERO_CARS.length)} aria-label="Previous car">‹</button>
                  <button className="grid h-9 w-9 place-items-center rounded-full border border-line hover:border-ink" onClick={() => setIdx((idx + 1) % HERO_CARS.length)} aria-label="Next car">›</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap band !pb-4">
        <SectionHead title={`${matches.length} cars match your filters`} sub="Change the budget, fuel, brand or body type above and this list updates instantly." link={`/cars?${query}`} linkText="See all with more filters" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {matches.slice(0, 8).map((c) => (
            <CarCard key={c.slug} car={c} />
          ))}
        </div>
        {matches.length === 0 && <p className="text-muted">No cars match. Try a wider budget or remove a filter.</p>}
      </section>
    </>
  )
}

function ToolsStrip() {
  const tools: [string, string, string][] = [
    ['Car Match quiz', '/tools/car-match', 'Get 5 picks for your needs'],
    ['On-road price', '/on-road-price', 'Road tax for your state'],
    ['EMI calculator', '/tools/emi', 'Plan your monthly budget'],
    ['Compare cars', '/compare', 'Up to 4 variants side by side'],
    ['Ownership cost', '/tools/ownership-cost', 'Petrol vs CNG vs EV, 5 years'],
    ['Sales report', '/sales-report', 'What India bought last month'],
  ]
  return (
    <section className="wrap">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {tools.map(([l, to, d], i) => (
          <Link key={to} to={to} className={`card p-4 transition hover:-translate-y-0.5 hover:border-ink ${i === 0 ? '!border-brand bg-brand-soft' : ''}`}>
            <p className="font-display font-extrabold">{l}</p>
            <p className="mt-1 text-sm text-muted">{d}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

function NewsRail() {
  const t = useT()
  const news = useDB((d) => d.news)
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' })
  const cars = useCars()
  return (
    <section className="wrap band">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h2 className="h-sec">{t('Latest news')}</h2>
        <div className="flex items-center gap-2">
          <Link to="/news" className="link mr-2">All news →</Link>
          <button className="grid h-10 w-10 place-items-center rounded-full border border-line hover:border-ink" onClick={() => scroll(-1)} aria-label="Scroll news left">‹</button>
          <button className="grid h-10 w-10 place-items-center rounded-full border border-line hover:border-ink" onClick={() => scroll(1)} aria-label="Scroll news right">›</button>
        </div>
      </div>
      <div
        ref={ref}
        className="scroll-x"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') scroll(1)
          if (e.key === 'ArrowLeft') scroll(-1)
        }}
      >
        {news.slice(0, 10).map((n) => {
          const car = cars.find((c) => c.slug === n.cars[0])
          return (
            <Link key={n.slug} to={`/news/${n.slug}`} className="card group w-[290px] overflow-hidden sm:w-[320px]">
              <div className="relative h-36 bg-paper">
                {car ? <CarArt body={car.body} color={car.colours[1]?.[1] ?? car.colours[0][1]} className="absolute inset-x-4 bottom-0 h-32" /> : <div className="grid h-full place-items-center font-display text-3xl font-black text-line">MCO</div>}
                <span className="absolute left-3 top-3 rounded-md bg-ink px-2 py-0.5 text-[11px] font-bold text-white">{n.cat}</span>
              </div>
              <div className="p-4">
                <p className="text-xs text-muted">{fmtDate(n.date)}</p>
                <h3 className="mt-1 font-bold leading-snug group-hover:text-brand">{n.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted">{n.summary}</p>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

function SalesBanner() {
  const cars = useCars()
  const month = SALES_MONTHS[0]
  const rows = useMemo(() => salesFor(cars, month).slice(0, 5), [cars, month])
  const max = rows[0]?.units ?? 1
  return (
    <section className="bg-paper">
      <div className="wrap band grid items-center gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="font-semibold text-brand">Sales report · {monthLabel(month)}</p>
          <h2 className="h-sec mt-1">{cars.find((c) => c.slug === rows[0]?.slug)?.name} was India's best-seller last month</h2>
          <p className="mt-2 text-muted">Model-wise and brand-wise rankings, EVs, SUVs, hatchbacks, sedans and MPVs, with year-on-year change.</p>
          <Link to="/sales-report" className="btn-dark mt-5">Open full sales report</Link>
        </div>
        <div className="card p-5">
          {rows.map((r, i) => {
            const c = cars.find((x) => x.slug === r.slug)!
            return (
              <div key={r.slug} className="grid grid-cols-[28px_minmax(0,1fr)_80px] items-center gap-3 py-2">
                <span className="font-display text-lg font-black text-muted">{i + 1}</span>
                <div>
                  <p className="text-sm font-semibold">{brandBySlug(c.brand)?.name} {c.name}</p>
                  <div className="mt-1 h-2.5 rounded-full bg-paper">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${(r.units / max) * 100}%` }} />
                  </div>
                </div>
                <span className="num text-sm font-bold">{num(r.units)}</span>
              </div>
            )
          })}
          <p className="mt-2 text-xs text-muted">Demo figures for the prototype. Connect real data from Admin before launch.</p>
        </div>
      </div>
    </section>
  )
}

function BrandsGrid() {
  const t = useT()
  const cars = useCars()
  return (
    <section className="wrap band" id="brands">
      <SectionHead title={t('All brands')} sub="Every brand with its starting price. Tap one to see all models." link="/brands" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {BRANDS.map((b) => {
          const list = cars.filter((c) => c.brand === b.slug && c.status !== 'upcoming')
          const from = list.length ? Math.min(...list.map((c) => c.price[0])) : 0
          return (
            <Link key={b.slug} to={`/brand/${b.slug}`} className="card flex items-center gap-3 p-3 transition hover:border-ink">
              <BrandBadge slug={b.slug} size={40} />
              <span className="min-w-0">
                <span className="block truncate font-bold">{b.name}</span>
                <span className="block text-xs text-muted">{from ? `from ${lakh(from)}` : 'Coming soon'}</span>
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

function Rail({ title, sub, link, status }: { title: string; sub: string; link: string; status: 'new' | 'upcoming' }) {
  const cars = useCars()
  const list = cars.filter((c) => c.status === status).sort((a, b) => (status === 'new' ? b.launched.localeCompare(a.launched) : a.launched.localeCompare(b.launched)))
  return (
    <section className="wrap band" id={status === 'new' ? 'launched' : 'upcoming'}>
      <SectionHead title={title} sub={sub} link={link} />
      <div className="scroll-x">
        {list.map((c) => (
          <div key={c.slug} className="w-[280px]">
            <CarCard car={c} />
          </div>
        ))}
      </div>
    </section>
  )
}

function MatchPromo() {
  return (
    <section className="wrap">
      <div className="grid items-center gap-6 overflow-hidden rounded-3xl bg-brand p-6 text-white sm:p-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="font-semibold text-white/80">New on MCO Auto</p>
          <h2 className="mt-1 text-3xl font-black sm:text-4xl">Car Match: answer 6 questions, get your top 5 cars</h2>
          <p className="mt-3 max-w-lg text-white/85">Budget, family size, daily running, city or highway, fuel and what matters most. We score every car in our catalogue and explain why each one fits.</p>
          <Link to="/tools/car-match" className="btn mt-5 bg-white text-ink hover:bg-paper">Start Car Match</Link>
        </div>
        <ol className="grid gap-2 text-sm">
          {['Budget up to ₹12 lakh', '5 people, weekend trips', '50 km a day, mostly city', 'Safety matters most'].map((s, i) => (
            <li key={s} className="flex items-center gap-3 rounded-xl bg-white/12 px-4 py-3" style={{ background: 'rgba(255,255,255,.12)' }}>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white font-bold text-brand">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function BestLists() {
  return (
    <section className="wrap band">
      <SectionHead title="Best cars lists" sub="Shortlists by budget, fuel and need, ranked by our scoring." link="/guides" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {BEST_LISTS.slice(0, 8).map((g) => (
          <Link key={g.slug} to={`/guides/${g.slug}`} className="card p-4 transition hover:border-ink">
            <p className="font-display text-lg font-extrabold leading-snug">{g.title}</p>
            <p className="mt-1 text-sm text-muted">{g.blurb}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

function BodyTypes() {
  const cars = useCars()
  return (
    <section className="bg-paper">
      <div className="wrap band">
        <SectionHead title="Browse by body type" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {BODIES.map((b) => (
            <Link key={b} to={`/cars?body=${b}`} className="card p-3 text-center transition hover:border-ink">
              <CarArt body={b} color="#5b5f66" className="mx-auto h-16" />
              <p className="mt-1 font-bold">{BODY_LABEL[b]}</p>
              <p className="text-xs text-muted">{cars.filter((c) => c.body === b).length} models</p>
            </Link>
          ))}
          <Link to="/cars?fuel=Electric" className="card p-3 text-center transition hover:border-ink">
            <CarArt body="compact-suv" color="#127a7a" className="mx-auto h-16" />
            <p className="mt-1 font-bold">Electric</p>
            <p className="text-xs text-muted">{cars.filter((c) => c.fuels.includes('Electric')).length} models</p>
          </Link>
        </div>
      </div>
    </section>
  )
}

function PopularCompare() {
  const t = useT()
  const cars = useCars()
  return (
    <section className="wrap band">
      <SectionHead title={t('Popular comparisons')} link="/compare" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {POPULAR_PAIRS.slice(0, 9).map(([a, b]) => {
          const A = cars.find((c) => c.slug === a)
          const B = cars.find((c) => c.slug === b)
          if (!A || !B) return null
          return (
            <Link key={a + b} to={`/compare/${a}-vs-${b}`} className="card flex items-center gap-3 p-4 transition hover:border-ink">
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{A.name}</p>
                <p className="text-xs text-muted tabular-nums">{lakh(A.price[0])}+</p>
              </div>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-xs font-black text-white">VS</span>
              <div className="min-w-0 flex-1 text-right">
                <p className="truncate font-bold">{B.name}</p>
                <p className="text-xs text-muted tabular-nums">{lakh(B.price[0])}+</p>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

function Ctas() {
  return (
    <section className="wrap grid gap-4 md:grid-cols-2">
      <div className="rounded-3xl bg-ink p-6 text-white sm:p-8">
        <h2 className="text-2xl font-black">See the on-road price in your state</h2>
        <p className="mt-2 text-white/75">Road tax, registration, insurance, TCS and FASTag, worked out for all 36 states and UTs.</p>
        <Link to="/on-road-price" className="btn-primary mt-5">Check on-road price</Link>
      </div>
      <div className="rounded-3xl border-2 border-ink p-6 sm:p-8">
        <h2 className="text-2xl font-black">Delivery soon? Use the PDI checklist</h2>
        <p className="mt-2 text-muted">A 40-point tick-box list for delivery day: VIN, paint, electrics, documents. Saves your progress on your phone.</p>
        <Link to="/guides/car-pdi-checklist" className="btn-dark mt-5">Open PDI checklist</Link>
      </div>
    </section>
  )
}

function Recent() {
  const recent = useDB((d) => d.recent)
  const cars = useCars()
  const list = recent.map((s) => cars.find((c) => c.slug === s)).filter(Boolean)
  if (!list.length) return null
  return (
    <section className="wrap band">
      <SectionHead title="Recently viewed" />
      <div className="scroll-x">
        {list.map((c) => (
          <div key={c!.slug} className="w-[260px]">
            <CarCard car={c!} />
          </div>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  useTitle('')
  const t = useT()
  return (
    <>
      <Hero />
      <ToolsStrip />
      <NewsRail />
      <SalesBanner />
      <BrandsGrid />
      <Rail title={t('Just launched')} sub="Launched in the last few weeks, with full variant prices." link="/cars?status=new" status="new" />
      <MatchPromo />
      <Rail title={t('Upcoming')} sub="Expected launches with estimated prices. Shortlist one to get an alert at launch." link="/cars?status=upcoming" status="upcoming" />
      <BestLists />
      <BodyTypes />
      <PopularCompare />
      <Ctas />
      <Recent />
    </>
  )
}
