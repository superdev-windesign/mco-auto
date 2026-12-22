import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { BRANDS, brandBySlug } from '../data/brands'
import { BODY_LABEL, type Body } from '../data/cars'
import ArticleImage from '../components/ArticleImage'
import CarArt from '../components/CarArt'
import CarPic, { heroImage } from '../components/CarPic'
import Finder from '../components/Finder'
import { PlayCircleIcon } from '@agenticuix/react'
import { BrandBadge, CarCard, SectionHead } from '../components/ui'
import { fmtDate, lakh } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'
import { useT } from '../lib/i18n'
import { useDB } from '../lib/store'
import { POPULAR_PAIRS } from './Compare'
import { BEST_LISTS } from '../data/guides'

const BODIES: Body[] = ['hatchback', 'sedan', 'compact-suv', 'suv', 'muv']

const HERO_CARS = ['hyundai-creta', 'mahindra-thar-roxx', 'tata-sierra', 'maruti-fronx']

function Hero() {
  const cars = useCars()
  const live = cars.filter((c) => c.status !== 'upcoming').length
  const showcase = HERO_CARS.map((slug) => cars.find((c) => c.slug === slug)).filter(Boolean) as typeof cars
  return (
    <section className="relative overflow-hidden border-b border-line bg-surface" id="finder">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-accent-100/50 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-48 -left-40 h-[420px] w-[420px] rounded-full bg-status-success/40 blur-3xl" aria-hidden />
      <div className="wrap relative grid gap-8 pb-10 pt-8 lg:pb-14 lg:pt-12">
        <div className="grid items-end gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="rise">
            <p className="inline-flex items-center gap-2 rounded-chip border border-line bg-surface px-2.5 py-1 text-xs font-medium text-fg-secondary">
              <span className="mc-gradient h-2 w-2 rounded-full" aria-hidden /> From the Motor Cosmo team
            </p>
            <h1 className="mt-3 text-[34px] font-semibold leading-[1.05] text-fg sm:text-[52px]">
              Find the car that is <span className="bg-gradient-to-r from-mc-cyan to-mc-lime bg-clip-text text-transparent">right for you</span>.
            </h1>
            <p className="mt-3 max-w-xl text-[17px] text-fg-secondary">
              Answer 5 quick questions: body type, fuel, seats, features and budget. We match {live} cars on sale in India and show you why each one fits.
            </p>
          </div>
          <div className="hidden grid-cols-2 gap-3 lg:grid">
            {showcase.slice(0, 4).map((c) => (
              <Link key={c.slug} to={`/car/${c.slug}`} className="group block">
                <CarPic car={c} prefer="cutout" className="aspect-[16/10] w-full transition-transform duration-300 group-hover:-translate-y-0.5" eager />
                <p className="mt-1 truncate text-xs text-fg-secondary">{brandBySlug(c.brand)?.name} {c.name} · from {lakh(c.price[0])}</p>
              </Link>
            ))}
          </div>
        </div>
        <Finder />
      </div>
    </section>
  )
}

const REELS: { title: string; url: string; views: string; slugs: string[] }[] = [
  { title: 'Tomahawk vs XEV 9S', url: 'https://www.instagram.com/reel/DgxRe_4SiO7/', views: '65.4K views', slugs: ['mahindra-xev-9e'] },
  { title: 'Combat vs Fortuner', url: 'https://www.instagram.com/reel/Dghw5KPJ4aB/', views: '11.5K views', slugs: ['toyota-fortuner'] },
  { title: 'XUV 3XO: which variant to buy', url: 'https://www.instagram.com/reel/DgnGJOoO-1t/', views: '10.8K views', slugs: ['mahindra-xuv-3xo'] },
  { title: 'Nexon EV vs Windsor vs Curvv', url: 'https://www.instagram.com/reel/Dg-Lv3Qy-rd/', views: '2.4K views', slugs: ['tata-nexon-ev', 'mg-windsor-ev', 'tata-curvv-ev'] },
  { title: 'e Vitara vs Grand Vitara hybrid', url: 'https://www.instagram.com/reel/Dgz5aRcya4B/', views: '2K views', slugs: ['maruti-e-vitara', 'maruti-grand-vitara'] },
  { title: 'Nexon EV vs CNG: which saves more', url: 'https://www.instagram.com/reel/Dg3Bl1PIrUU/', views: '1.9K views', slugs: ['tata-nexon-ev', 'tata-nexon'] },
  { title: 'Hycross vs XEV 9S', url: 'https://www.instagram.com/reel/Dg7dSjrSAqs/', views: '1.6K views', slugs: ['toyota-innova-hycross'] },
  { title: 'Salary se car: 50K, 1L, 1.5L', url: 'https://www.instagram.com/reel/DhAu34kym7r/', views: 'New', slugs: ['maruti-swift', 'hyundai-creta'] },
]

function ChannelSection() {
  const cars = useCars()
  return (
    <section className="wrap band" id="motor-cosmo">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-caption-emphasis uppercase tracking-wide text-accent-600">Motor Cosmo on Instagram</p>
          <h2 className="h-sec mt-1">Watch before you buy</h2>
          <p className="mt-1 max-w-2xl text-fg-secondary">Short Hinglish reels from our channel: honest comparisons, variant picks and money maths. No fake winners, only buyer-fit.</p>
        </div>
        <a href="https://www.instagram.com/motorcosmo7/" target="_blank" rel="noreferrer" className="btn-primary">
          Follow @motorcosmo7
        </a>
      </div>
      <div className="scroll-x mt-6">
        {REELS.map((r) => {
          const car = r.slugs.map((s) => cars.find((c) => c.slug === s)).find(Boolean)
          return (
            <a key={r.url} href={r.url} target="_blank" rel="noreferrer" className="group block w-[220px] sm:w-[240px]">
              <div className="relative aspect-[9/16] overflow-hidden rounded-surface border border-line bg-gradient-to-b from-accent-50 via-surface to-status-success/30">
                {car && <CarPic car={car} prefer="cutout" rounded={false} className="absolute inset-x-0 top-[22%] aspect-[16/10] w-full !bg-transparent" />}
                <div className="absolute inset-x-0 top-0 flex items-center gap-2 p-3">
                  <img src="/brand/motorcosmo-logo.svg" alt="" className="h-4 w-auto" />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface via-surface/90 to-transparent p-3 pt-10">
                  <p className="line-clamp-2 font-semibold text-fg" title={r.title}>{r.title}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-fg-secondary">
                    <PlayCircleIcon className="size-4 text-accent-600" aria-hidden /> Reel · {r.views}
                  </p>
                </div>
                <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-surface/90 text-accent-600 shadow-lg transition-transform duration-300 group-hover:scale-110" aria-hidden>
                  <PlayCircleIcon className="size-7" />
                </span>
              </div>
            </a>
          )
        })}
      </div>
    </section>
  )
}

function ToolsStrip() {
  const tools: [string, string, string][] = [
    ['On-road price', '/on-road-price', 'Road tax for your state'],
    ['EMI calculator', '/tools/emi', 'Plan your monthly budget'],
    ['Compare cars', '/compare', 'Up to 4 variants side by side'],
    ['Ownership cost', '/tools/ownership-cost', 'Petrol vs CNG vs EV, 5 years'],
    ['Buying guides', '/guides', 'Best-car lists by budget'],
  ]
  return (
    <section className="wrap">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        {tools.map(([l, to, d]) => (
          <Link key={to} to={to} className="card p-4 transition hover:-translate-y-0.5 hover:border-ink">
            <p className="font-display font-semibold">{l}</p>
            <p className="mt-1 text-sm text-fg-secondary">{d}</p>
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
          return (
            <Link key={n.slug} to={`/news/${n.slug}`} className="card group w-[290px] overflow-hidden sm:w-[320px]">
              <div className="relative aspect-video bg-paper">
                <ArticleImage article={n} className="absolute inset-0 h-full w-full" />
              </div>
              <div className="p-4">
                <p className="text-xs text-fg-secondary"><span className="font-semibold text-brand">{n.cat}</span> · {fmtDate(n.date)}</p>
                <h3 className="mt-1 font-bold leading-snug group-hover:text-brand">{n.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-fg-secondary">{n.summary}</p>
              </div>
            </Link>
          )
        })}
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
                <span className="block text-xs text-fg-secondary">{from ? `from ${lakh(from)}` : 'Coming soon'}</span>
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

function BestLists() {
  return (
    <section className="wrap band">
      <SectionHead title="Best cars lists" sub="Shortlists by budget, fuel and need, ranked by our scoring." link="/guides" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {BEST_LISTS.slice(0, 8).map((g) => (
          <Link key={g.slug} to={`/guides/${g.slug}`} className="card p-4 transition hover:border-ink">
            <p className="font-display text-lg font-semibold leading-snug">{g.title}</p>
            <p className="mt-1 text-sm text-fg-secondary">{g.blurb}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

function BodyThumb({ body, fuel }: { body: string; fuel?: string }) {
  const cars = useCars()
  const car = cars.find((c) => (fuel ? c.fuels.includes(fuel as never) : c.body === body) && heroImage(c.slug, 'cutout'))
  if (car) return <CarPic car={car} prefer="cutout" className="aspect-[16/10] w-full" />
  return <CarArt body={body as never} color="#5b5f66" className="mx-auto h-16" />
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
              <BodyThumb body={b} />
              <p className="mt-1 font-bold">{BODY_LABEL[b]}</p>
              <p className="text-xs text-fg-secondary">{cars.filter((c) => c.body === b).length} models</p>
            </Link>
          ))}
          <Link to="/cars?fuel=Electric" className="card p-3 text-center transition hover:border-ink">
            <BodyThumb body="compact-suv" fuel="Electric" />
            <p className="mt-1 font-bold">Electric</p>
            <p className="text-xs text-fg-secondary">{cars.filter((c) => c.fuels.includes('Electric')).length} models</p>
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
        {POPULAR_PAIRS.slice(0, 6).map(([a, b]) => {
          const A = cars.find((c) => c.slug === a)
          const B = cars.find((c) => c.slug === b)
          if (!A || !B) return null
          return (
            <Link key={a + b} to={`/compare/${a}-vs-${b}`} className="card group relative p-2 transition hover:border-ink">
              <div className="grid grid-cols-2 gap-2">
                {[A, B].map((c) => (
                  <div key={c.slug} className="min-w-0">
                    <CarPic car={c} className="aspect-[4/3] w-full" />
                    <p className="mt-2 truncate px-1 font-bold group-hover:text-brand" title={c.name}>{c.name}</p>
                    <p className="truncate px-1 pb-1 text-xs text-fg-secondary tabular-nums">from {lakh(c.price[0])}</p>
                  </div>
                ))}
              </div>
              <span className="absolute left-1/2 top-[34%] grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand text-xs font-semibold text-white ring-4 ring-surface">VS</span>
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
      <div className="text-fg rounded-3xl border border-accent-100 bg-accent-50 p-6 sm:p-8">
        <h2 className="text-2xl font-semibold">See the on-road price in your state</h2>
        <p className="mt-2 text-fg-secondary">Road tax, registration, insurance, TCS and FASTag, worked out for all 36 states and UTs.</p>
        <Link to="/on-road-price" className="btn-primary mt-5">Check on-road price</Link>
      </div>
      <div className="rounded-3xl border-2 border-ink p-6 sm:p-8">
        <h2 className="text-2xl font-semibold">Delivery soon? Use the PDI checklist</h2>
        <p className="mt-2 text-fg-secondary">A 40-point tick-box list for delivery day: VIN, paint, electrics, documents. Saves your progress on your phone.</p>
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
      <div className="h-8" />
      <ToolsStrip />
      <PopularCompare />
      <ChannelSection />
      <NewsRail />
      <Rail title={t('Just launched')} sub="Launched in the last few weeks, with full variant prices." link="/cars?status=new" status="new" />
      <BodyTypes />
      <Rail title={t('Upcoming')} sub="Expected launches with estimated prices. Shortlist one to get an alert at launch." link="/cars?status=upcoming" status="upcoming" />
      <BrandsGrid />
      <BestLists />
      <Ctas />
      <Recent />
    </>
  )
}
