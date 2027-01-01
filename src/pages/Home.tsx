import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRightIcon,
  CalculatorIcon,
  ChecklistIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GitCompareIcon,
  IconButton,
  MapPinIcon,
  PiggyBankIcon,
  PlayIcon,
  Skeleton,
} from '@agenticuix/react'
import { BLOG_CATS, catLink } from '../data/articles'
import { BRANDS } from '../data/brands'
import { BODY_LABEL, type Body } from '../data/cars'
import { BEST_LISTS } from '../data/guides'
import { REELS, reelCover, reelUrl, type Reel } from '../data/reels'
import { ArticleRow, ArticleTile } from '../components/Articles'
import BestListGrid from '../components/BestListGrid'
import CarPic, { heroImage } from '../components/CarPic'
import Finder, { EMPTY_ANSWERS, type Answers } from '../components/Finder'
import HeroStage, { type Segment } from '../components/HeroStage'
import PairGrid from '../components/PairGrid'
import IconTile, { type Hue, type IconType } from '../components/IconTile'
import { BrandMark, CarCard, SectionHead } from '../components/ui'
import { useArticles } from '../lib/articles'
import { lakh } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'
import { useT } from '../lib/i18n'
import { useDB } from '../lib/store'
import { INSTAGRAM } from '../components/Layout'
import { POPULAR_PAIRS } from '../data/pairs'

/* ───────────────────────── Hero: headline, moving cars and the quiz as one piece ───────────────────────── */

function Hero() {
  const live = useCars().filter((c) => c.status !== 'upcoming').length
  const [draft, setDraft] = useState<Answers>(EMPTY_ANSWERS)
  const [picked, setPicked] = useState<{ segment: Segment; n: number } | null>(null)
  const bring = (segment: Segment) => setPicked((p) => ({ segment, n: (p?.n ?? 0) + 1 }))

  const change = (next: Answers) => {
    const body = next.bodies.find((b) => !draft.bodies.includes(b))
    if (body) bring(body)
    else if (next.fuels.includes('Electric') && !draft.fuels.includes('Electric')) bring('Electric')
    else if (next.seats.some((s) => s !== '5' && !draft.seats.includes(s))) bring('muv')
    setDraft(next)
  }
  const choose = (s: Segment) => {
    const flip = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
    change(s === 'Electric' ? { ...draft, fuels: flip(draft.fuels, 'Electric') } : { ...draft, bodies: flip(draft.bodies, s) })
  }

  return (
    <section className="hero-bg overflow-hidden" id="finder">
      <div className="wrap pb-10 pt-6 lg:pb-14 lg:pt-10">
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="rise self-center lg:pb-10">
            <h1 className="text-[38px] font-semibold leading-[1.05] text-fg sm:text-[56px]">Find the car that is right for you.</h1>
            <p className="mt-4 max-w-md text-pretty text-lg text-fg-secondary">Answer 5 quick questions. We check {live} cars on sale in India and show you why each match fits.</p>
          </div>
          <div className="relative z-10 -mb-2.5">
            <HeroStage picked={picked} chosen={[...draft.bodies, ...(draft.fuels.includes('Electric') ? (['Electric'] as const) : [])]} onChoose={choose} />
          </div>
        </div>
        <Finder draft={draft} onDraft={change} />
      </div>
    </section>
  )
}

/* ───────────────────────── Tools ───────────────────────── */

const TOOLS: { label: string; to: string; note: string; icon: IconType; hue: Hue }[] = [
  { label: 'On-road price', to: '/on-road-price', note: 'Road tax for your state', icon: MapPinIcon, hue: 'orange' },
  { label: 'EMI calculator', to: '/tools/emi', note: 'Plan your monthly budget', icon: CalculatorIcon, hue: 'yellow' },
  { label: 'Compare cars', to: '/compare', note: 'Up to 4 side by side', icon: GitCompareIcon, hue: 'violet' },
  { label: 'Ownership cost', to: '/tools/ownership-cost', note: 'Petrol, CNG or EV over 5 years', icon: PiggyBankIcon, hue: 'pink' },
  { label: 'PDI checklist', to: '/guides/car-pdi-checklist', note: 'Tick it off on delivery day', icon: ChecklistIcon, hue: 'lime' },
]

function ToolsStrip() {
  const t = useT()
  return (
    <section className="wrap band" aria-label="Tools">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {TOOLS.map((l) => (
          <Link key={l.to} to={l.to} className="card-link flex items-center gap-3 p-4 lg:flex-col lg:items-start lg:gap-4 lg:p-5">
            <IconTile icon={l.icon} hue={l.hue} />
            <span className="min-w-0">
              <span className="block font-semibold text-fg">{t(l.label)}</span>
              <span className="mt-0.5 block text-sm text-fg-secondary">{l.note}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* ───────────────────────── Rows that scroll sideways ───────────────────────── */

function Shelf({ title, sub, link, linkText, id, children }: { title: string; sub?: string; link?: string; linkText?: string; id?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [overflows, setOverflows] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setOverflows(el.scrollWidth > el.clientWidth + 4)
    const seen = new ResizeObserver(measure)
    seen.observe(el)
    measure()
    return () => seen.disconnect()
  }, [children])
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' })
  return (
    <section className="wrap band" id={id}>
      <div className="mb-5 flex items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="h-sec">{title}</h2>
          {sub && <p className="mt-1.5 max-w-2xl text-balance text-fg-secondary">{sub}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {link && (
            <Link to={link} className="btn-ghost whitespace-nowrap text-sm">
              <span className="max-sm:hidden">{linkText ?? 'View all'}</span>
              <span className="sm:hidden">View all</span>
              <ArrowRightIcon className="size-4" aria-hidden />
            </Link>
          )}
          <span className={`hidden gap-2 ${overflows ? 'sm:flex' : ''}`}>
            <IconButton icon={ChevronLeftIcon} aria-label={`Scroll ${title} left`} onClick={() => scroll(-1)} />
            <IconButton icon={ChevronRightIcon} aria-label={`Scroll ${title} right`} onClick={() => scroll(1)} />
          </span>
        </div>
      </div>
      <div
        ref={ref}
        className="scroll-x -mx-4 scroll-px-4 px-4 pt-1 sm:mx-0 sm:scroll-px-0 sm:px-0"
        tabIndex={0}
        role="group"
        aria-label={title}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') scroll(1)
          if (e.key === 'ArrowLeft') scroll(-1)
        }}
      >
        {children}
      </div>
    </section>
  )
}

function ReelCard({ r }: { r: Reel }) {
  const cars = useCars()
  const [noCover, setNoCover] = useState(false)
  const list = r.slugs.map((s) => cars.find((c) => c.slug === s)).filter(Boolean) as typeof cars
  return (
    <a href={reelUrl(r.code)} target="_blank" rel="noreferrer" className="group block w-[230px] sm:w-[272px]">
      <div className="card-link relative aspect-[5/7] w-full overflow-hidden">
        {noCover ? (
          <div className="well flex h-full flex-col justify-center gap-2 p-3">
            {list.slice(0, 2).map((c) => (
              <CarPic key={c.slug} car={c} bare className="aspect-[16/10] w-full" />
            ))}
          </div>
        ) : (
          <img src={reelCover(r.code)} alt={`Cover of the reel “${r.title}”`} loading="lazy" onError={() => setNoCover(true)} className="h-full w-full object-cover object-[50%_12%]" />
        )}
        <span className="absolute bottom-3 right-3 grid size-11 place-items-center rounded-full bg-surface text-fg shadow-lg transition-transform duration-300 group-hover:scale-110" aria-hidden>
          <PlayIcon className="size-5" />
        </span>
      </div>
      <p className="mt-3 line-clamp-2 font-semibold leading-snug text-fg transition-colors duration-200 group-hover:text-accent-700" title={r.title}>{r.title}</p>
      <p className="mt-0.5 text-sm text-fg-secondary">{r.views}</p>
    </a>
  )
}

function Reels() {
  return (
    <Shelf id="motor-cosmo" title="Watch before you buy" sub="Short Hinglish reels from our Instagram: honest comparisons, variant picks and money maths.">
      {REELS.map((r) => (
        <ReelCard key={r.code} r={r} />
      ))}
      <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="card-link grid aspect-[5/7] w-[230px] place-items-center self-start p-6 text-center sm:w-[272px]">
        <span>
          <img src="/brand/motorcosmo-logo.svg" alt="" className="mx-auto h-10" />
          <span className="mt-5 block font-semibold text-fg">See every reel on Instagram</span>
          <span className="mt-1 block text-sm text-fg-secondary">@motorcosmo7</span>
        </span>
      </a>
    </Shelf>
  )
}

function Rail({ title, sub, link, status }: { title: string; sub: string; link: string; status: 'new' | 'upcoming' }) {
  const cars = useCars()
  // Upcoming cars join the home page once there is a real photo of them.
  const list = cars.filter((c) => c.status === status && (status === 'new' || heroImage(c.slug))).sort((a, b) => (status === 'new' ? Number(Boolean(heroImage(b.slug))) - Number(Boolean(heroImage(a.slug))) || b.launched.localeCompare(a.launched) : a.launched.localeCompare(b.launched))).slice(0, 12)
  if (!list.length) return null
  return (
    <Shelf id={status === 'new' ? 'launched' : 'upcoming'} title={title} sub={sub} link={link}>
      {list.map((c) => (
        <div key={c.slug} className="w-[290px] max-w-[420px] !grow">
          <CarCard car={c} />
        </div>
      ))}
    </Shelf>
  )
}

function News() {
  const t = useT()
  const { state, list } = useArticles()
  const news = list.filter((a) => a.section === 'news').slice(0, 10)
  if (state === 'ready' && !news.length) return null
  if (state === 'failed') return null
  return (
    <Shelf title={t('Latest news')} link="/news" linkText="All news">
      {state === 'loading' && [1, 2, 3].map((i) => <Skeleton key={i} className="h-80 w-[290px] max-w-[460px] !grow rounded-surface sm:w-[320px]" />)}
      {news.map((a) => <ArticleTile key={a.slug} a={a} className="w-[290px] max-w-[460px] !grow sm:w-[320px]" />)}
    </Shelf>
  )
}

/** One big guide, the next few as rows, and the topics below. */
function Blog() {
  const t = useT()
  const { list } = useArticles()
  const blog = list.filter((a) => a.section === 'blog')
  if (!blog.length) return null
  // One guide per topic first, so the block shows the range of the blog.
  const seen = new Set<string>()
  const [lead, ...rest] = [...blog.filter((a) => !seen.has(a.cat) && seen.add(a.cat)), ...blog].filter((a, i, all) => all.indexOf(a) === i).slice(0, 5)
  return (
    <section className="wrap band">
      <SectionHead title={t('From the blog')} sub="Plain answers on choosing, buying and running a car." link="/blog" linkText="All articles" />
      <div className="grid gap-4 lg:grid-cols-2">
        <ArticleTile a={lead} />
        {rest.length > 0 && (
          <ul className="card grid content-between divide-y divide-line px-4 sm:px-5">
            {rest.map((a) => <li key={a.slug}><ArticleRow a={a} className="py-4" /></li>)}
          </ul>
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {BLOG_CATS.filter((c) => blog.some((a) => a.cat === c.cat)).map((c) => <Link key={c.cat} to={catLink('blog', c.cat)} className="chip">{c.cat}</Link>)}
      </div>
    </section>
  )
}

/* ───────────────────────── Grids ───────────────────────── */

function PopularCompare() {
  const t = useT()
  return (
    <section className="wrap band">
      <SectionHead title={t('Popular comparisons')} sub="The matchups buyers ask us about most." link="/compare" linkText="Compare any cars" />
      <PairGrid pairs={POPULAR_PAIRS} />
    </section>
  )
}

const BODIES: { body: Body; slug: string }[] = [
  { body: 'hatchback', slug: 'maruti-swift' },
  { body: 'sedan', slug: 'hyundai-verna' },
  { body: 'compact-suv', slug: 'maruti-brezza' },
  { body: 'suv', slug: 'hyundai-creta' },
  { body: 'muv', slug: 'toyota-innova-hycross' },
]

function BodyTypes() {
  const cars = useCars()
  const tiles = [
    ...BODIES.map((b) => ({ key: b.body as string, label: BODY_LABEL[b.body], to: `/cars?body=${b.body}`, slug: b.slug, n: cars.filter((c) => c.body === b.body).length })),
    { key: 'ev', label: 'Electric', to: '/cars?fuel=Electric', slug: 'mahindra-be-6', n: cars.filter((c) => c.fuels.includes('Electric')).length },
  ]
  return (
    <section className="wrap band">
      <SectionHead title="Browse by body type" link="/cars" linkText="All cars" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map((t) => {
          const car = cars.find((c) => c.slug === t.slug)
          return (
            <Link key={t.key} to={t.to} className="card-link p-1.5 text-center">
              {car && <CarPic car={car} className="aspect-[16/11] w-full" />}
              <p className="mt-2.5 truncate px-1 font-semibold">{t.label}</p>
              <p className="pb-2.5 text-sm text-fg-secondary">{t.n} models</p>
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
      <SectionHead title={t('All brands')} sub="Pick a brand to see all its models and prices." link="/brands" linkText={`All ${BRANDS.length} brands`} />
      <div className="grid grid-cols-3 gap-2 sm:gap-3 md:grid-cols-4 lg:grid-cols-6">
        {BRANDS.filter((b) => b.tier !== 'super').map((b) => {
          const list = cars.filter((c) => c.brand === b.slug && c.status !== 'upcoming')
          const from = list.length ? Math.min(...list.map((c) => c.price[0])) : 0
          return (
            <Link key={b.slug} to={`/brand/${b.slug}`} className="card-link flex flex-col items-center px-2 pb-3 pt-3 text-center sm:px-3 sm:pb-4 sm:pt-5">
              <BrandMark slug={b.slug} className="h-[64px] max-sm:[zoom:.72] sm:h-[76px]" />
              <span className="mt-1 block w-full truncate font-semibold max-sm:text-sm sm:mt-2">{b.name}</span>
              <span className="mt-0.5 block text-xs text-fg-secondary tabular-nums sm:text-sm">{from ? <><span className="max-sm:hidden">from </span>{lakh(from)}</> : 'Coming soon'}</span>
            </Link>
          )
        })}
        <Link to="/cars" className="card-link group col-span-2 flex items-center justify-between gap-4 p-5 md:max-lg:col-span-4">
          <span>
            <span className="block text-lg font-semibold">Not sure about the brand?</span>
            <span className="mt-0.5 block text-sm text-fg-secondary">See all {cars.length} cars in one list and filter them.</span>
          </span>
          <ArrowRightIcon className="size-5 shrink-0 text-accent-700 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </section>
  )
}

function BestLists() {
  return (
    <section className="wrap band">
      <SectionHead title="Best car lists" sub="Ready shortlists by budget, fuel and need, ranked by our score." link="/guides" linkText="All lists" />
      <BestListGrid lists={BEST_LISTS.slice(0, 8)} />
    </section>
  )
}

function Ctas() {
  const items: { icon: IconType; hue: Hue; title: string; text: string; to: string; cta: string }[] = [
    { icon: MapPinIcon, hue: 'orange', title: 'See the on-road price in your state', text: 'Road tax, registration, insurance, TCS and FASTag, worked out for all 36 states and UTs.', to: '/on-road-price', cta: 'Check on-road price' },
    { icon: ChecklistIcon, hue: 'lime', title: 'Delivery soon? Use the PDI checklist', text: 'A 40-point tick-box list for delivery day: VIN, paint, electrics and documents. Your ticks are saved on your phone.', to: '/guides/car-pdi-checklist', cta: 'Open PDI checklist' },
  ]
  return (
    <section className="wrap band grid gap-4 md:grid-cols-2">
      {items.map((c) => (
        <div key={c.to} className="card flex flex-col items-start p-6 sm:p-8">
          <IconTile icon={c.icon} hue={c.hue} size="lg" solid />
          <h2 className="mt-5 text-2xl font-semibold">{c.title}</h2>
          <p className="mb-6 mt-2 text-fg-secondary">{c.text}</p>
          <Link to={c.to} className="btn-primary mt-auto">{c.cta}</Link>
        </div>
      ))}
    </section>
  )
}

function Recent() {
  const recent = useDB((d) => d.recent)
  const cars = useCars()
  const list = recent.map((s) => cars.find((c) => c.slug === s)).filter(Boolean) as typeof cars
  if (!list.length) return null
  return (
    <Shelf title="Recently viewed">
      {list.map((c) => (
        <div key={c.slug} className="w-[290px]">
          <CarCard car={c} />
        </div>
      ))}
    </Shelf>
  )
}

export default function Home() {
  useTitle('')
  const t = useT()
  return (
    <>
      <Hero />
      <ToolsStrip />
      <PopularCompare />
      <Reels />
      <Rail title={t('Just launched')} sub="Launched in the last six months, with full variant prices." link="/cars?status=new" status="new" />
      <News />
      <BodyTypes />
      <Rail title={t('Upcoming')} sub="Expected launches with estimated prices. Shortlist one to get an alert at launch." link="/cars?status=upcoming" status="upcoming" />
      <BrandsGrid />
      <BestLists />
      <Blog />
      <Ctas />
      <Recent />
    </>
  )
}
