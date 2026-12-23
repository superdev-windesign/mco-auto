import { useEffect, useState } from 'react'
import { seatLabel } from '../lib/calc'
import { Link, useParams } from 'react-router-dom'
import { brandBySlug } from '../data/brands'
import { ARTICLE_GUIDES, BEST_LISTS, PDI, sortList } from '../data/guides'
import { BODY_LABEL } from '../data/cars'
import { ArrowRightIcon, BatteryChargingIcon, BookOpenIcon, Button, CheckIcon, ChecklistIcon, Chip, CopyIcon, GaugeUpIcon, LeafIcon, MapPinIcon, ProgressBar, RupeeCircleIcon } from '@agenticuix/react'
import { Reads } from '../components/Articles'
import BestListGrid from '../components/BestListGrid'
import CarPic from '../components/CarPic'
import { Tick } from '../components/form'
import IconTile, { type Hue, type IconType } from '../components/IconTile'
import { Breadcrumb, Empty } from '../components/ui'
import { fmtDate, priceRange } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'
import { mcoScore } from '../lib/score'
import NotFound from './NotFound'

const GUIDE_LOOK: Record<string, [IconType, Hue]> = {
  'car-pdi-checklist': [ChecklistIcon, 'lime'],
  'how-on-road-price-is-calculated': [MapPinIcon, 'orange'],
  'car-loan-tips': [RupeeCircleIcon, 'yellow'],
  'cng-vs-petrol-which-is-cheaper': [LeafIcon, 'lime'],
  'ev-vs-petrol-5-year-cost': [BatteryChargingIcon, 'cyan'],
  'claimed-vs-real-mileage': [GaugeUpIcon, 'violet'],
}

export function GuidesList() {
  useTitle('Car buying guides')
  const groups = ['Delivery & buying', 'Running costs', 'Real mileage'] as const
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Guides']]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">Buying guides</h1>
      <p className="mt-2 max-w-3xl text-fg-secondary">Shortlists, cost maths and checklists built around what you really pay.</p>

      <section className="mt-8">
        <h2 className="mb-4 text-2xl font-semibold">Best car lists</h2>
        <BestListGrid lists={BEST_LISTS} />
      </section>

      {groups.map((grp) => (
        <section key={grp} className="mt-12">
          <h2 className="mb-4 text-2xl font-semibold">{grp}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ARTICLE_GUIDES.filter((g) => g.group === grp).map((g) => (
              <Link key={g.slug} to={`/guides/${g.slug}`} className="card-link group flex flex-col p-5">
                <IconTile icon={GUIDE_LOOK[g.slug]?.[0] ?? BookOpenIcon} hue={GUIDE_LOOK[g.slug]?.[1] ?? 'cyan'} />
                <p className="mt-4 text-sm text-fg-secondary">{fmtDate(g.date)}</p>
                <p className="mt-1 text-lg font-semibold leading-snug">{g.title}</p>
                <p className="mt-1 text-sm text-fg-secondary">{g.blurb}</p>
                <p className="mt-auto flex items-center gap-1.5 pt-4 text-sm font-medium text-accent-700">Read guide <ArrowRightIcon className="size-4" aria-hidden /></p>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <Reads title="More from the blog" want={{ section: 'blog', cats: ['Buying guide', 'Comparison'] }} link="/blog" />

      <section className="card mt-12 p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Want a guide on something else?</h2>
        <p className="mt-1 text-fg-secondary">Tell us the topic. The most-requested one becomes our next guide.</p>
        <Link to="/contact?topic=guide" className="btn-primary mt-5">Request a topic</Link>
      </section>
    </div>
  )
}

const PDI_KEY = 'mco-pdi'

function PdiChecklist() {
  const [done, setDone] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(PDI_KEY) || '{}')
    } catch {
      return {}
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(PDI_KEY, JSON.stringify(done))
    } catch {
      /* ignore */
    }
  }, [done])
  const total = PDI.reduce((a, s) => a + s.items.length, 0)
  const count = Object.values(done).filter(Boolean).length
  const [copied, setCopied] = useState(false)
  const pending = PDI.flatMap((s) => s.items.filter((i) => !done[i]).map((i) => `${s.h}: ${i}`))
  return (
    <div className="mt-6">
      <div className="card sticky top-20 z-20 flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
        <p className="font-semibold tabular-nums">{count} of {total} checked</p>
        <div className="min-w-32 flex-1"><ProgressBar aria-label="Checklist progress" value={(count / total) * 100} /></div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            leadingIcon={copied ? CheckIcon : CopyIcon}
            onPress={async () => {
              try {
                await navigator.clipboard.writeText(pending.length ? `PDI items still to check:\n- ${pending.join('\n- ')}` : 'PDI complete. All items checked.')
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              } catch {
                /* blocked */
              }
            }}
          >
            {copied ? 'Copied' : 'Copy what is left'}
          </Button>
          <Button variant="ghost" size="sm" onPress={() => setDone({})}>Reset</Button>
        </div>
      </div>
      <div className="mt-4 grid gap-5">
        {PDI.map((s) => {
          const c = s.items.filter((i) => done[i]).length
          return (
            <section key={s.h} className="card p-5">
              <h2 className="flex items-center justify-between text-xl font-semibold">
                {s.h}
                <span className={`text-sm font-medium tabular-nums ${c === s.items.length ? 'text-status-success-text' : 'text-fg-secondary'}`}>{c} of {s.items.length}</span>
              </h2>
              <ul className="mt-3 grid gap-1">
                {s.items.map((i) => (
                  <li key={i}>
                    <div className="rounded-control-md px-2 py-2.5 transition-colors duration-200 hover:bg-sunken">
                      <Tick checked={!!done[i]} onChange={() => setDone({ ...done, [i]: !done[i] })}>
                        <span className={done[i] ? 'text-fg-secondary line-through' : ''}>{i}</span>
                      </Tick>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      {count === total && <p className="mt-6 rounded-tile bg-status-success p-4 font-medium text-status-success-text">All done. Sign the delivery note only after the dealer fixes anything you flagged.</p>}
    </div>
  )
}

export function GuidePage() {
  const { slug } = useParams()
  const cars = useCars()
  const list = BEST_LISTS.find((g) => g.slug === slug)
  const art = ARTICLE_GUIDES.find((g) => g.slug === slug)
  useTitle(list?.title ?? art?.title ?? 'Guide not found')
  if (list) {
    const ranked = cars.filter(list.filter).sort(sortList(list))
    return (
      <div className="wrap py-8">
        <Breadcrumb items={[['Home', '/'], ['Guides', '/guides'], [list.title]]} />
        <h1 className="text-3xl font-semibold sm:text-4xl">{list.title}</h1>
        <p className="mt-2 max-w-3xl text-fg-secondary">{list.intro}</p>
        <p className="mt-1 text-sm text-fg-secondary">Updated automatically whenever prices or specs change. {ranked.length} cars.</p>
        {!ranked.length && <div className="mt-6"><Empty title="No cars in this list right now" /></div>}
        <ol className="mt-6 grid gap-3">
          {ranked.map((c, i) => (
            <li key={c.slug}>
              <Link to={`/car/${c.slug}`} className="card-link group grid grid-cols-[36px_110px_minmax(0,1fr)] items-center gap-4 p-3 pr-5 sm:grid-cols-[44px_200px_minmax(0,1fr)_auto] sm:gap-6">
                <span className="text-center text-2xl font-semibold tabular-nums text-fg sm:text-3xl">{i + 1}</span>
                <CarPic car={c} className="aspect-[16/10] w-full" sizes="220px" />
                <div className="min-w-0">
                  <p className="text-lg font-semibold transition-colors duration-200 group-hover:text-accent-700">{brandBySlug(c.brand)?.name} {c.name}</p>
                  <p className="mt-0.5 text-sm text-fg-secondary">{BODY_LABEL[c.body]}, {c.fuels.join(', ')}, {seatLabel(c)}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {c.ncap > 0 && <Chip variant="compact" color="lime">{c.ncap}-star NCAP</Chip>}
                    <Chip variant="compact" color="gray" className="!h-auto max-w-full !whitespace-normal py-px text-start">{list.metric ? list.metric(c) : c.pros[0]}</Chip>
                  </div>
                </div>
                <div className="max-sm:col-span-3 max-sm:flex max-sm:items-center max-sm:justify-between max-sm:border-t max-sm:border-line max-sm:px-2 max-sm:pt-3 sm:text-end">
                  <p className="font-semibold tabular-nums">{priceRange(c.price)}</p>
                  <p className="mt-0.5 text-sm text-fg-secondary">Cosmo score <b className="font-semibold text-fg tabular-nums">{mcoScore(c)}</b></p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-fg-secondary">How we rank: the Cosmo score weighs safety (36%), efficiency (24%), space (20%) and value for money (20%).</p>
      </div>
    )
  }
  if (!art) return <NotFound />
  return (
    <article className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Guides', '/guides'], [art.title]]} />
      <div className="mx-auto max-w-3xl">
        <p className="text-sm text-fg-secondary">{art.group}, {fmtDate(art.date)}</p>
        <h1 className="mt-1 text-3xl font-semibold leading-tight sm:text-[40px]">{art.title}</h1>
        <p className="mt-2 text-lg text-fg-secondary">{art.blurb}</p>
        {art.sections.map((s) => (
          <section key={s.h} className="mt-8">
            <h2 className="text-2xl font-semibold">{s.h}</h2>
            {s.p.map((p, i) => <p key={i} className="mt-3 text-[17px] leading-relaxed">{p}</p>)}
          </section>
        ))}
        {art.slug === 'car-pdi-checklist' && <PdiChecklist />}
        {art.tool && (
          <div className="card mt-10 flex flex-wrap items-center justify-between gap-3 p-6">
            <p className="text-lg font-semibold">Put your own numbers in</p>
            <Link to={art.tool[1]} className="btn-primary">{art.tool[0]}</Link>
          </div>
        )}
      </div>
    </article>
  )
}
