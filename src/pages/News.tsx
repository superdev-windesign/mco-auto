import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { brandBySlug, BRANDS } from '../data/brands'
import type { NewsCat } from '../data/news'
import ArticleBody from '../components/ArticleBody'
import CarArt from '../components/CarArt'
import { Breadcrumb, CarCard, Empty } from '../components/ui'
import { fmtDate, lakh, monthLabel } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'
import { useDB, type PriceChange } from '../lib/store'
import NotFound from './NotFound'

const CATS: NewsCat[] = ['Launch', 'Price update', 'Facelift', 'Sales', 'EV', 'Spy shots', 'Upcoming', 'Tips']
const PER_PAGE = 9

export function NewsList() {
  useTitle('Car news')
  const news = useDB((d) => d.news)
  const cars = useCars()
  const [sp, setSp] = useSearchParams()
  const cat = sp.get('cat') || ''
  const q = (sp.get('q') || '').toLowerCase()
  const page = Math.max(1, Number(sp.get('page') || 1))
  const list = useMemo(
    () => [...news].sort((a, b) => b.date.localeCompare(a.date)).filter((n) => (!cat || n.cat === cat) && (!q || (n.title + n.summary).toLowerCase().includes(q))),
    [news, cat, q],
  )
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp)
    if (v) n.set(k, v)
    else n.delete(k)
    if (k !== 'page') n.delete('page')
    setSp(n)
  }
  const [lead, ...rest] = shown
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['News']]} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black sm:text-4xl">Car news</h1>
          <p className="mt-1 text-muted">Launches, price changes, facelifts, sales and EV updates.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input className="input !w-60" placeholder="Search news" value={sp.get('q') || ''} onChange={(e) => set('q', e.target.value)} aria-label="Search news" />
          <Link to="/price-changes" className="btn-ghost">Price changes</Link>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className={`chip ${!cat ? 'chip-on' : ''}`} onClick={() => set('cat', '')}>All</button>
        {CATS.map((c) => (
          <button key={c} className={`chip ${cat === c ? 'chip-on' : ''}`} onClick={() => set('cat', c)}>{c}</button>
        ))}
      </div>
      {!shown.length && <div className="mt-6"><Empty title="No articles found">Try another category or search.</Empty></div>}
      {lead && (
        <Link to={`/news/${lead.slug}`} className="card group mt-6 grid overflow-hidden md:grid-cols-2">
          <div className="relative min-h-52 bg-paper">
            {lead.hero && <img src={lead.hero.src} alt="" className="absolute inset-0 h-full w-full object-cover" />}
            {!lead.hero && (() => {
              const c = cars.find((x) => x.slug === lead.cars[0])
              return c ? <CarArt body={c.body} color={c.colours[0][1]} className="absolute inset-x-6 bottom-2 h-[85%]" /> : null
            })()}
            <span className="absolute left-4 top-4 rounded-md bg-brand px-2 py-0.5 text-xs font-bold text-white">{lead.cat}</span>
          </div>
          <div className="p-6">
            <p className="text-sm text-muted">{fmtDate(lead.date)} · {lead.author}</p>
            <h2 className="mt-2 text-2xl font-extrabold leading-tight group-hover:text-brand sm:text-3xl">{lead.title}</h2>
            <p className="mt-3 text-muted">{lead.summary}</p>
            <p className="mt-4 font-semibold text-brand">Read full story →</p>
          </div>
        </Link>
      )}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rest.map((n) => {
          const c = cars.find((x) => x.slug === n.cars[0])
          return (
            <Link key={n.slug} to={`/news/${n.slug}`} className="card group overflow-hidden">
              <div className="relative h-32 bg-paper">
                {n.hero && <img src={n.hero.src} alt="" loading="lazy" className="h-full w-full object-cover" />}
                {!n.hero && c && <CarArt body={c.body} color={c.colours[1]?.[1] ?? c.colours[0][1]} className="absolute inset-x-4 bottom-0 h-28" />}
                <span className="absolute left-3 top-3 rounded-md bg-ink px-2 py-0.5 text-[11px] font-bold text-white">{n.cat}</span>
              </div>
              <div className="p-4">
                <p className="text-xs text-muted">{fmtDate(n.date)}</p>
                <h3 className="mt-1 font-bold leading-snug group-hover:text-brand">{n.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-muted">{n.summary}</p>
              </div>
            </Link>
          )
        })}
      </div>
      {pages > 1 && (
        <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
          <button className="btn-ghost !min-h-10" disabled={page === 1} onClick={() => set('page', String(page - 1))}>← Prev</button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button key={p} className={`chip ${p === page ? 'chip-on' : ''}`} onClick={() => set('page', String(p))} aria-current={p === page ? 'page' : undefined}>{p}</button>
          ))}
          <button className="btn-ghost !min-h-10" disabled={page === pages} onClick={() => set('page', String(page + 1))}>Next →</button>
        </nav>
      )}
    </div>
  )
}

export function NewsArticle() {
  const { slug } = useParams()
  const news = useDB((d) => d.news)
  const cars = useCars()
  const n = news.find((x) => x.slug === slug)
  const [copied, setCopied] = useState(false)
  useTitle(n?.title ?? 'Article not found')
  if (!n) return <NotFound />
  const related = n.cars.map((s) => cars.find((c) => c.slug === s)).filter(Boolean)
  const lead = related[0]
  const more = news.filter((x) => x.slug !== n.slug).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)
  return (
    <article className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['News', '/news'], [n.cat, `/news?cat=${encodeURIComponent(n.cat)}`]]} />
      <div className="mx-auto max-w-3xl">
        <span className="rounded-md bg-brand px-2 py-0.5 text-xs font-bold text-white">{n.cat}</span>
        <h1 className="mt-3 text-3xl font-black leading-tight sm:text-[42px]">{n.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted">
          <span>{n.author}</span>
          <span>·</span>
          <time dateTime={n.date}>{fmtDate(n.date)}</time>
          <button
            className="ml-auto chip !min-h-8 text-xs"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.href)
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              } catch {
                /* blocked */
              }
            }}
          >
            {copied ? 'Copied' : 'Copy link'}
          </button>
        </div>
        {n.hero && (
          <figure className="mt-6">
            <img src={n.hero.src} alt={n.hero.alt} className="aspect-video w-full rounded-3xl border border-line object-cover" />
            <figcaption className="mt-2 text-sm text-muted">{n.hero.credit}</figcaption>
          </figure>
        )}
        {!n.hero && lead && (
          <div className="mt-6 rounded-3xl bg-paper p-6">
            <CarArt body={lead.body} color={lead.colours[0][1]} className="mx-auto w-full max-w-[520px]" label={lead.name} />
          </div>
        )}
        <p className="mt-6 text-lg font-semibold leading-relaxed text-ink-2">{n.summary}</p>
        <ArticleBody article={n} />
      </div>
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="h-sec mb-5">Cars in this story</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((c) => <CarCard key={c!.slug} car={c!} />)}
          </div>
        </section>
      )}
      <section className="mt-12">
        <h2 className="h-sec mb-5">More news</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {more.map((m) => (
            <Link key={m.slug} to={`/news/${m.slug}`} className="card p-4 hover:border-ink">
              <p className="text-xs text-muted">{fmtDate(m.date)} · {m.cat}</p>
              <p className="mt-1 font-bold">{m.title}</p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  )
}

const KIND_STYLE: Record<PriceChange['kind'], string> = {
  PRICE: 'bg-ink text-white',
  LAUNCH: 'bg-brand text-white',
  FACELIFT: 'bg-good text-white',
  DISCONTINUED: 'bg-line text-ink-2',
}

export function PriceChanges() {
  useTitle('Car price changes')
  const log = useDB((d) => d.priceLog)
  const cars = useCars()
  const [kind, setKind] = useState<PriceChange['kind'] | ''>('')
  const [brand, setBrand] = useState('')
  const list = useMemo(
    () => [...log].sort((a, b) => b.date.localeCompare(a.date)).filter((p) => (!kind || p.kind === kind) && (!brand || p.car.startsWith(brand) || cars.find((c) => c.slug === p.car)?.brand === brand)),
    [log, kind, brand, cars],
  )
  const byMonth = list.reduce<Record<string, PriceChange[]>>((acc, p) => ((acc[p.date.slice(0, 7)] ||= []).push(p), acc), {})
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['News', '/news'], ['Price changes']]} />
      <h1 className="text-3xl font-black sm:text-4xl">Price changes</h1>
      <p className="mt-1 text-muted">Every launch, price hike, price cut and discontinuation we track, newest first. Shortlist a car to get an alert when its price drops.</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {(['', 'PRICE', 'LAUNCH', 'FACELIFT', 'DISCONTINUED'] as const).map((k) => (
          <button key={k} className={`chip ${kind === k ? 'chip-on' : ''}`} onClick={() => setKind(k)}>{k ? k[0] + k.slice(1).toLowerCase() : 'All'}</button>
        ))}
        <select className="input !min-h-9 !w-auto text-sm" value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Filter by brand">
          <option value="">All brands</option>
          {BRANDS.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
        </select>
      </div>
      {!list.length && <div className="mt-6"><Empty title="No price changes match" /></div>}
      {Object.entries(byMonth).map(([m, items]) => (
        <section key={m} className="mt-8">
          <h2 className="mb-3 text-xl font-extrabold">{monthLabel(m)}</h2>
          <ul className="grid gap-2">
            {items.map((p) => {
              const c = cars.find((x) => x.slug === p.car)
              const down = p.kind === 'PRICE' && p.to[0] + p.to[1] < p.from[0] + p.from[1]
              return (
                <li key={p.id} className="card flex flex-wrap items-center gap-3 p-3">
                  <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${KIND_STYLE[p.kind]}`}>{p.kind}</span>
                  <span className="text-sm text-muted">{fmtDate(p.date)}</span>
                  {c ? <Link to={`/car/${c.slug}`} className="font-semibold hover:text-brand">{brandBySlug(c.brand)?.name} {c.name}</Link> : <span className="font-semibold">{p.car}</span>}
                  <span className="text-sm">
                    {p.kind === 'LAUNCH' && <>launched at {lakh(p.to[0])} – {lakh(p.to[1]).replace('₹', '')}</>}
                    {p.kind === 'DISCONTINUED' && <>removed from the line-up</>}
                    {(p.kind === 'PRICE' || p.kind === 'FACELIFT') && (
                      <>
                        {lakh(p.from[0])}–{lakh(p.from[1]).replace('₹', '')} → <b className={down ? 'text-good' : 'text-brand'}>{lakh(p.to[0])}–{lakh(p.to[1]).replace('₹', '')}</b>
                        <span className={`ml-2 text-xs font-bold ${down ? 'text-good' : 'text-brand'}`}>{down ? '▼ cheaper' : '▲ costlier'}</span>
                      </>
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
