import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRightIcon, Button, CheckIcon, Chip, CopyIcon, Pagination, SearchField, Skeleton } from '@agenticuix/react'
import { anchorOf, LISTS } from '../../server/articles/lib.mjs'
import ArticleBody from '../components/ArticleBody'
import ArticleImage from '../components/ArticleImage'
import ArticleVideo from '../components/ArticleVideo'
import { ArticleLead, ArticlesFailed, ArticlesLoading, ArticleTile } from '../components/Articles'
import { Pill } from '../components/form'
import IconTile from '../components/IconTile'
import { Breadcrumb, CarCard, Empty, SectionHead } from '../components/ui'
import { BLOG_CATS, catLink, catsOf, linkTo, SECTIONS, type Article, type Cat, type Section } from '../data/articles'
import { track } from '../lib/analytics'
import { pick, useArticle, useArticles } from '../lib/articles'
import { fmtDate } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'
import NotFound from './NotFound'

const PER_PAGE = 12

function Topics({ count }: { count: (c: Cat) => number }) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
      {BLOG_CATS.filter((c) => count(c.cat)).map((c) => (
        <Link key={c.cat} to={catLink('blog', c.cat)} className="card-link group flex items-center gap-2.5 p-2.5 max-lg:[&:last-child:nth-child(odd)]:col-span-2 sm:gap-3 sm:p-4">
          <span className="sm:hidden"><IconTile icon={c.icon} hue={c.hue} size="sm" /></span>
          <span className="max-sm:hidden"><IconTile icon={c.icon} hue={c.hue} /></span>
          <span className="min-w-0">
            <span className="block font-semibold leading-snug transition-colors duration-200 group-hover:text-accent-700 max-sm:text-[15px]">{c.cat}</span>
            <span className="block text-sm text-fg-secondary max-sm:hidden">{c.note}</span>
          </span>
          <span className="ml-auto shrink-0 text-sm tabular-nums text-fg-secondary max-sm:hidden" aria-label={`${count(c.cat)} articles`}>{count(c.cat)}</span>
        </Link>
      ))}
    </div>
  )
}

export function ArticlesPage({ section }: { section: Section }) {
  const S = SECTIONS[section]
  const { state, list: all } = useArticles()
  const [sp, setSp] = useSearchParams()
  const top = useRef<HTMLDivElement>(null)
  const cat = catsOf(section).find((c) => c === sp.get('cat'))
  const q = (sp.get('q') ?? '').trim().toLowerCase()
  const mine = useMemo(() => all.filter((a) => a.section === section), [all, section])
  const list = useMemo(() => mine.filter((a) => (!cat || a.cat === cat) && (!q || `${a.title} ${a.summary} ${a.cat} ${(a.tags ?? []).join(' ')}`.toLowerCase().includes(q))), [mine, cat, q])
  const count = (c: Cat) => mine.filter((a) => a.cat === c).length
  const whole = !cat && !q
  useTitle(cat ? `${cat}: ${S.title.toLowerCase()}` : LISTS[section][0], LISTS[section][1])

  // The first page of the whole list opens with one big story.
  const lead = whole ? list[0] : undefined
  const rest = lead ? list.slice(1) : list
  const pages = Math.max(1, Math.ceil(rest.length / PER_PAGE))
  const page = Math.min(pages, Math.max(1, Math.floor(Number(sp.get('page'))) || 1))
  const shown = rest.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp)
    if (v) n.set(k, v)
    else n.delete(k)
    if (k !== 'page') n.delete('page')
    setSp(n, { replace: k === 'q' })
    if (k === 'page') top.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="wrap py-8">
      <Breadcrumb items={cat ? [['Home', '/'], [S.name, S.path], [cat]] : [['Home', '/'], [S.name]]} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">{cat && section === 'blog' ? cat : S.title}</h1>
          <p className="mt-2 text-fg-secondary">{(cat && BLOG_CATS.find((c) => c.cat === cat)?.note) ?? S.sub}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
          <SearchField className="w-full sm:!w-64" placeholder={S.search} value={sp.get('q') ?? ''} onChange={(v) => set('q', v)} aria-label={S.search} />
          {section === 'news' && <Link to="/price-changes" className="btn-ghost">Price changes</Link>}
        </div>
      </div>

      <div ref={top} className="scroll-mt-24">
        {section === 'blog' && whole && page === 1 ? (
          <Topics count={count} />
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            <Pill on={!cat} onClick={() => set('cat', '')}>All</Pill>
            {catsOf(section).filter((c) => c === cat || count(c)).map((c) => (
              <Pill key={c} on={cat === c} onClick={() => set('cat', c)}>{c}</Pill>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6">
        {state === 'loading' && <ArticlesLoading lead={whole} />}
        {state === 'failed' && <ArticlesFailed />}
        {state === 'ready' && !list.length && (
          <Empty title={mine.length ? 'No articles found' : 'The first articles are on their way'}>{mine.length ? 'Try another topic or search.' : 'Please look again soon.'}</Empty>
        )}
        {lead && page === 1 && (
          <>
            {section === 'blog' && <h2 className="mb-4 mt-4 text-2xl font-semibold">Newest guides</h2>}
            <ArticleLead a={lead} />
          </>
        )}
        {shown.length > 0 && !(lead && page === 1) && <h2 className="sr-only">Articles</h2>}
        <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${lead && page === 1 ? 'mt-4' : ''}`}>
          {shown.map((a) => <ArticleTile key={a.slug} a={a} />)}
        </div>
      </div>
      {pages > 1 && (
        <div className="mt-8 flex justify-center">
          <Pagination page={page} totalPages={pages} onChange={(x) => set('page', x > 1 ? String(x) : '')} />
        </div>
      )}
    </div>
  )
}

/** The tool that helps with what the reader just read. */
function nextStep(a: Article): { title: string; text: string; to: string; cta: string } {
  switch (a.cat) {
    case 'Finance & insurance':
      return { title: 'Work out your own EMI', text: 'Loan, tenure and interest for any car, with the year-by-year split.', to: '/tools/emi', cta: 'Open EMI calculator' }
    case 'Rules & documents':
      return { title: 'See the on-road price in your state', text: 'Road tax, registration, insurance and fees for all 36 states and UTs.', to: '/on-road-price', cta: 'Check on-road price' }
    case 'Ownership':
    case 'Maintenance':
      return { title: 'What will your car cost to keep?', text: 'Fuel, service, insurance and resale over five years, for up to three cars.', to: '/tools/ownership-cost', cta: 'Check ownership cost' }
    case 'EV':
    case 'EV guide':
      return { title: 'See every electric car on sale', text: 'Prices, range and battery size, with filters.', to: '/cars?fuel=Electric', cta: 'Browse electric cars' }
    case 'Price update':
      return { title: 'Follow price changes', text: 'New launches with today’s prices, and every change we log.', to: '/price-changes', cta: 'See price changes' }
    case 'Comparison':
      if (a.cars.length > 1) return { title: 'Put these cars side by side', text: 'Every variant, spec and cost in one table.', to: `/compare/${a.cars[0]}-vs-${a.cars[1]}`, cta: 'Compare them' }
  }
  return { title: 'Not sure which car fits you?', text: 'Answer 5 quick questions and see the cars that match, with the reasons.', to: '/tools/car-match', cta: 'Find my car' }
}

function ShareRow({ title }: { title: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="flex gap-2 sm:ml-auto">
      <Button
        variant="secondary"
        size="sm"
        leadingIcon={copied ? CheckIcon : CopyIcon}
        onPress={async () => {
          try {
            await navigator.clipboard.writeText(window.location.href)
            track('share', { method: 'Copy link', content_type: 'article' })
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          } catch {
            /* blocked */
          }
        }}
      >
        {copied ? 'Copied' : 'Copy link'}
      </Button>
      <Button variant="secondary" size="sm" onPress={() => (track('share', { method: 'WhatsApp', content_type: 'article' }), window.open(`https://wa.me/?text=${encodeURIComponent(`${title}\n${window.location.href}`)}`, '_blank', 'noopener'))}>
        Share on WhatsApp
      </Button>
    </div>
  )
}

export function ArticlePage({ section }: { section: Section }) {
  const { slug = '' } = useParams()
  const { article: a, retry } = useArticle(slug)
  const { list } = useArticles()
  const cars = useCars()
  const ready = a && a !== 'failed' ? a : undefined
  useTitle(ready ? ready.title : a === null ? 'Article not found' : (list.find((x) => x.slug === slug)?.title ?? SECTIONS[section].title), ready?.summary)
  useEffect(() => {
    if (ready) track('article_view', { article: ready.slug, article_topic: ready.cat })
  }, [ready?.slug]) // eslint-disable-line react-hooks/exhaustive-deps
  if (a === null) return <NotFound />
  if (a === 'failed') return <div className="wrap py-16"><ArticlesFailed retry={retry} /></div>
  if (!a)
    return (
      <div className="wrap py-8" role="status" aria-label="Loading article">
        <div className="mx-auto grid max-w-3xl gap-4 pt-10">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="aspect-video w-full rounded-tile" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    )
  if ((a.section ?? 'news') !== section) return <Navigate to={linkTo(a)} replace />

  const related = a.cars.map((s) => cars.find((c) => c.slug === s)).filter((c) => c !== undefined).slice(0, 8)
  const close = pick(list, cars, { cars: a.cars, cats: [a.cat], not: a.slug }, 3)
  const more = [...close, ...list.filter((x) => x.section === section && x.slug !== a.slug && !close.includes(x))].slice(0, 3)
  const heads = a.body.flatMap((b) => (b.type === 'h2' ? [b.text] : []))
  const next = nextStep(a)
  return (
    <article className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], [SECTIONS[section].name, SECTIONS[section].path], [a.cat, catLink(section, a.cat)]]} />
      <div className="mx-auto max-w-3xl">
        <Chip variant="subtle" color="blue">{a.cat}</Chip>
        <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-[42px]">{a.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-fg-secondary">
          <span>{a.author}</span>
          <time dateTime={a.date}>{fmtDate(a.date)}</time>
          {a.updated && a.updated !== a.date && <span>Updated <time dateTime={a.updated}>{fmtDate(a.updated)}</time></span>}
          <ShareRow title={a.title} />
        </div>
        <ArticleImage article={a} eager showCredit className="mt-6 aspect-[16/9] w-full" rounded />
        <p className="mt-6 text-lg font-semibold leading-relaxed text-fg">{a.summary}</p>
        {a.video && <ArticleVideo key={a.slug} video={a.video} />}
        {heads.length > 3 && (
          <nav className="card mt-6 p-5" aria-label="In this article">
            <p className="font-semibold">In this article</p>
            <ol className="mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
              {heads.map((h) => (
                <li key={h}><Link to={`#${anchorOf(h)}`} className="text-[15px] text-fg-secondary transition-colors duration-200 hover:text-accent-700">{h}</Link></li>
              ))}
            </ol>
          </nav>
        )}
        <ArticleBody article={a} />
        <aside className="card mt-10 flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div className="min-w-0 flex-1 basis-64">
            <p className="text-lg font-semibold">{next.title}</p>
            <p className="mt-1 text-fg-secondary">{next.text}</p>
          </div>
          <Link to={next.to} className="btn-primary">{next.cta} <ArrowRightIcon className="size-4" aria-hidden /></Link>
        </aside>
      </div>
      {related.length > 0 && (
        <section className="mt-14">
          <SectionHead title={related.length === 1 ? 'The car in this article' : 'Cars in this article'} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((c) => <CarCard key={c.slug} car={c} />)}
          </div>
        </section>
      )}
      {more.length > 0 && (
        <section className="mt-14">
          <SectionHead title="Read next" link={SECTIONS[section].path} linkText={section === 'news' ? 'All news' : 'All articles'} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((x) => <ArticleTile key={x.slug} a={x} />)}
          </div>
        </section>
      )}
    </article>
  )
}
