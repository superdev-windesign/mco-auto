import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { brandBySlug, BRANDS } from '../data/brands'
import type { NewsCat } from '../data/news'
import { ArrowRightIcon, Button, CheckIcon, Chip, CopyIcon, Pagination, SearchField, type ChipColor } from '@agenticuix/react'
import { Pill, SelectBox } from '../components/form'
import ArticleBody from '../components/ArticleBody'
import ArticleImage from '../components/ArticleImage'
import CarPic from '../components/CarPic'
import { Breadcrumb, CarCard, Empty, TableCard } from '../components/ui'
import { fmtDate, monthLabel, priceRange } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'
import { useDB, type PriceChange } from '../lib/store'
import NotFound from './NotFound'

const CATS: NewsCat[] = ['Launch', 'Price update', 'Facelift', 'Sales', 'EV', 'Spy shots', 'Upcoming', 'Tips']
const PER_PAGE = 9

export function NewsList() {
  useTitle('Car news')
  const news = useDB((d) => d.news)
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
          <h1 className="text-3xl font-semibold sm:text-4xl">Car news</h1>
          <p className="mt-2 text-fg-secondary">Launches, price changes, facelifts, sales and EV updates.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SearchField className="w-full sm:!w-64" placeholder="Search news" value={sp.get('q') || ''} onChange={(v) => set('q', v)} aria-label="Search news" />
          <Link to="/price-changes" className="btn-ghost">Price changes</Link>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Pill on={!cat} onClick={() => set('cat', '')}>All</Pill>
        {CATS.map((c) => (
          <Pill key={c} on={cat === c} onClick={() => set('cat', c)}>{c}</Pill>
        ))}
      </div>
      {!shown.length && <div className="mt-6"><Empty title="No articles found">Try another category or search.</Empty></div>}
      {lead && (
        <Link to={`/news/${lead.slug}`} className="card-link group mt-6 grid overflow-hidden md:grid-cols-2">
          <div className="relative aspect-video overflow-hidden">
            <ArticleImage article={lead} eager className="absolute inset-0 h-full w-full" />
          </div>
          <div className="self-center p-6 sm:p-8">
            <p className="text-sm text-fg-secondary"><span className="font-semibold text-accent-700">{lead.cat}</span>, {fmtDate(lead.date)}</p>
            <h2 className="mt-2 text-2xl font-semibold leading-tight group-hover:text-accent-700 sm:text-3xl">{lead.title}</h2>
            <p className="mt-3 text-fg-secondary">{lead.summary}</p>
            <p className="mt-5 flex items-center gap-1.5 font-medium text-accent-700">Read full story <ArrowRightIcon className="size-4" aria-hidden /></p>
          </div>
        </Link>
      )}
      <div className={`mt-4 grid gap-4 sm:grid-cols-2 ${rest.length % 4 === 0 || rest.length > 6 ? 'lg:grid-cols-4' : rest.length === 2 ? '' : 'lg:grid-cols-3'}`}>
        {rest.map((n) => {
          return (
            <Link key={n.slug} to={`/news/${n.slug}`} className="card-link group overflow-hidden">
              <div className="relative aspect-video overflow-hidden">
                <ArticleImage article={n} className="absolute inset-0 h-full w-full" />
              </div>
              <div className="p-4">
                <p className="text-[13px] text-fg-secondary"><span className="font-semibold text-accent-700">{n.cat}</span>, {fmtDate(n.date)}</p>
                <h3 className="mt-1 font-semibold leading-snug group-hover:text-accent-700">{n.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-fg-secondary">{n.summary}</p>
              </div>
            </Link>
          )
        })}
      </div>
      {pages > 1 && (
        <div className="mt-8 flex justify-center">
          <Pagination page={page} totalPages={pages} onChange={(x) => set('page', String(x))} />
        </div>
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
  const more = news.filter((x) => x.slug !== n.slug).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)
  return (
    <article className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['News', '/news'], [n.cat, `/news?cat=${encodeURIComponent(n.cat)}`]]} />
      <div className="mx-auto max-w-3xl">
        <Chip variant="subtle" color="blue">{n.cat}</Chip>
        <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-[42px]">{n.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-fg-secondary">
          <span>{n.author}</span>
          <time dateTime={n.date}>{fmtDate(n.date)}</time>
          <Button
            variant="secondary"
            size="sm"
            className="ml-auto"
            leadingIcon={copied ? CheckIcon : CopyIcon}
            onPress={async () => {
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
          </Button>
        </div>
        <ArticleImage article={n} eager showCredit className="mt-6 aspect-[16/9] w-full" rounded />
        <p className="mt-6 text-lg font-semibold leading-relaxed text-fg">{n.summary}</p>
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
            <Link key={m.slug} to={`/news/${m.slug}`} className="card-link p-4">
              <p className="text-xs text-fg-secondary">{m.cat}, {fmtDate(m.date)}</p>
              <p className="mt-1 font-semibold">{m.title}</p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  )
}

const KIND: Record<PriceChange['kind'], [string, ChipColor]> = {
  PRICE: ['Price', 'blue'],
  LAUNCH: ['Launch', 'lime'],
  FACELIFT: ['Facelift', 'purple'],
  DISCONTINUED: ['Discontinued', 'gray'],
}
/** A full date, or just the month when that is all the maker gave. */
const day = (d: string) => (d.length > 7 ? fmtDate(d) : monthLabel(d))

export function PriceChanges() {
  useTitle('Car price changes')
  const changes = useDB((d) => d.priceLog)
  const cars = useCars()
  // Launches come from the catalogue itself; price changes are logged when a price is edited.
  const log = useMemo<PriceChange[]>(() => {
    const logged = new Set(changes.filter((x) => x.kind === 'LAUNCH').map((x) => x.car))
    const since = `${new Date().getFullYear() - 1}-01`
    const launches = cars.filter((c) => c.status !== 'upcoming' && c.launched >= since && !logged.has(c.slug))
    return [...changes, ...launches.map((c) => ({ id: `launch-${c.slug}`, car: c.slug, from: [0, 0] as [number, number], to: c.price, date: c.launched, kind: 'LAUNCH' as const }))]
  }, [changes, cars])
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
      <h1 className="text-3xl font-semibold sm:text-4xl">Price changes</h1>
      <p className="mt-2 text-fg-secondary">New launches with today's prices, and every price change we log from now on. Shortlist a car to get an alert when its price drops.</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {(['', 'PRICE', 'LAUNCH', 'FACELIFT', 'DISCONTINUED'] as const).map((k) => (
          <Pill key={k} on={kind === k} onClick={() => setKind(k)}>{k ? k[0] + k.slice(1).toLowerCase() : 'All'}</Pill>
        ))}
        <SelectBox size="sm" className="!w-48" value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Filter by brand">
          <option value="">All brands</option>
          {BRANDS.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
        </SelectBox>
      </div>
      {!list.length && <div className="mt-6"><Empty title="No price changes match" /></div>}
      {Object.entries(byMonth).map(([m, items]) => (
        <section key={m} className="mt-8">
          <h2 className="mb-3 text-xl font-semibold">{monthLabel(m)}</h2>
          <TableCard>
            <thead>
              <tr>
                <th>Car</th>
                <th className="max-sm:hidden">Date</th>
                <th className="max-sm:hidden">Change</th>
                <th className="num max-md:hidden">Old price</th>
                <th className="num">New price</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => {
                const c = cars.find((x) => x.slug === p.car)
                const moved = p.kind === 'PRICE' || p.kind === 'FACELIFT'
                const down = moved && p.to[0] + p.to[1] < p.from[0] + p.from[1]
                const chips = (
                  <>
                    <Chip variant="compact" color={KIND[p.kind][1]}>{KIND[p.kind][0]}</Chip>
                    {moved && <Chip variant="compact" color={down ? 'lime' : 'rose'}>{down ? 'Cheaper' : 'Costlier'}</Chip>}
                  </>
                )
                return (
                  <tr key={p.id}>
                    <td className="font-semibold">
                      {c ? (
                        <Link to={`/car/${c.slug}`} className="flex items-center gap-3 transition-colors duration-200 hover:text-accent-700">
                          <CarPic car={c} className="h-12 w-[76px] shrink-0 max-sm:h-10 max-sm:w-16" sizes="80px" />
                          <span>
                            {brandBySlug(c.brand)?.name} {c.name}
                            <span className="mt-0.5 block text-xs font-normal text-fg-secondary sm:hidden">{day(p.date)}</span>
                          </span>
                        </Link>
                      ) : (
                        p.car
                      )}
                    </td>
                    <td className="whitespace-nowrap max-sm:hidden">{day(p.date)}</td>
                    <td className="max-sm:hidden">
                      <span className="flex flex-wrap items-center gap-1.5">{chips}</span>
                    </td>
                    <td className="num max-md:hidden">{moved ? priceRange(p.from) : '—'}</td>
                    <td className="num font-semibold max-sm:whitespace-normal">
                      {p.kind === 'DISCONTINUED' ? <span className="max-sm:hidden">—</span> : priceRange(p.to)}
                      <span className="mt-1 flex flex-wrap justify-end gap-1 sm:hidden">{chips}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </TableCard>
        </section>
      ))}
    </div>
  )
}
