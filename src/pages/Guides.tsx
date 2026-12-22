import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { brandBySlug } from '../data/brands'
import { ARTICLE_GUIDES, BEST_LISTS, PDI, sortList } from '../data/guides'
import { BODY_LABEL, FUEL_UNIT } from '../data/cars'
import CarPic from '../components/CarPic'
import { Breadcrumb, Empty } from '../components/ui'
import { fmtDate, priceRange } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'
import { mcoScore } from '../lib/score'
import NotFound from './NotFound'

export function GuidesList() {
  useTitle('Car buying guides')
  const cars = useCars()
  const groups = ['Delivery & buying', 'Running costs', 'Real mileage'] as const
  const owners = cars.filter((c) => c.owner && c.owner.reports >= 250).slice(0, 6)
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Guides']]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">Buying guides</h1>
      <p className="mt-1 max-w-3xl text-fg-secondary">Shortlists, cost maths and checklists focused on what you actually pay and the mileage you actually get.</p>

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-semibold">Best cars lists</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BEST_LISTS.map((g) => (
            <Link key={g.slug} to={`/guides/${g.slug}`} className="card p-4 hover:border-ink">
              <p className="font-display text-lg font-semibold">{g.title}</p>
              <p className="mt-1 text-sm text-fg-secondary">{g.blurb}</p>
              <p className="mt-2 text-sm font-semibold text-brand">{cars.filter(g.filter).length} cars ranked →</p>
            </Link>
          ))}
        </div>
      </section>

      {groups.map((grp) => (
        <section key={grp} className="mt-10">
          <h2 className="mb-3 text-xl font-semibold">{grp}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ARTICLE_GUIDES.filter((g) => g.group === grp).map((g) => (
              <Link key={g.slug} to={`/guides/${g.slug}`} className="card p-4 hover:border-ink">
                <p className="text-xs text-fg-secondary">{fmtDate(g.date)}</p>
                <p className="mt-1 font-display text-lg font-semibold leading-snug">{g.title}</p>
                <p className="mt-1 text-sm text-fg-secondary">{g.blurb}</p>
                <p className="mt-2 text-sm font-semibold text-brand">Read guide →</p>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section className="mt-10">
        <h2 className="mb-1 text-xl font-semibold">Owner-reported mileage</h2>
        <p className="mb-3 text-sm text-fg-secondary">From owner reports, not lab tests.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {owners.map((c) => (
            <Link key={c.slug} to={`/car/${c.slug}`} className="card flex items-center gap-4 p-4 hover:border-ink">
              <CarPic car={c} className="h-16 w-28 shrink-0" />
              <div>
                <p className="font-bold">{brandBySlug(c.brand)?.name} {c.name}</p>
                <p className="text-sm text-fg-secondary">Claimed {c.mileage[c.fuels[0]]} · <span className="font-semibold text-good">Owners {c.owner!.city} city</span> {FUEL_UNIT[c.fuels[0]]}</p>
                <p className="text-xs text-fg-secondary">{c.owner!.reports} reports</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-3xl bg-paper p-6">
        <h2 className="text-xl font-semibold">Want a guide on something else?</h2>
        <p className="mt-1 text-fg-secondary">Tell us the topic. The most-requested one becomes our next guide.</p>
        <Link to="/contact?topic=guide" className="btn-dark mt-4">Request a topic</Link>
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
      <div className="sticky top-16 z-20 -mx-4 bg-white/95 px-4 py-3 backdrop-blur md:top-[100px]">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-bold tabular-nums">{count} / {total} checked</p>
          <div className="h-2.5 min-w-40 flex-1 rounded-full bg-paper"><div className="h-full rounded-full bg-good transition-all" style={{ width: `${(count / total) * 100}%` }} /></div>
          <button className="chip !min-h-8 text-xs" onClick={() => setDone({})}>Reset</button>
          <button
            className="chip !min-h-8 text-xs"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(pending.length ? `PDI items still to check:\n- ${pending.join('\n- ')}` : 'PDI complete. All items checked.')
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              } catch {
                /* blocked */
              }
            }}
          >
            {copied ? 'Copied' : 'Copy pending items'}
          </button>
        </div>
      </div>
      <div className="mt-4 grid gap-5">
        {PDI.map((s) => {
          const c = s.items.filter((i) => done[i]).length
          return (
            <section key={s.h} className="card p-5">
              <h2 className="flex items-center justify-between text-xl font-semibold">
                {s.h}
                <span className={`text-sm ${c === s.items.length ? 'text-good' : 'text-fg-secondary'}`}>{c}/{s.items.length}</span>
              </h2>
              <ul className="mt-3 grid gap-1">
                {s.items.map((i) => (
                  <li key={i}>
                    <label className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-lg px-2 py-2 hover:bg-paper ${done[i] ? 'text-fg-secondary line-through' : ''}`}>
                      <input type="checkbox" className="mt-0.5" checked={!!done[i]} onChange={() => setDone({ ...done, [i]: !done[i] })} />
                      {i}
                    </label>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      {count === total && <p className="mt-6 rounded-2xl bg-good-soft p-4 font-semibold text-good">All done. Sign the delivery note only after the dealer fixes anything you flagged.</p>}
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
              <Link to={`/car/${c.slug}`} className="card grid items-center gap-4 p-4 hover:border-ink sm:grid-cols-[44px_140px_minmax(0,1fr)_auto]">
                <span className="font-display text-3xl font-semibold text-brand">{i + 1}</span>
                <CarPic car={c} className="aspect-[16/10] w-36" />
                <div>
                  <p className="text-lg font-bold">{brandBySlug(c.brand)?.name} {c.name}</p>
                  <p className="text-sm text-fg-secondary">{BODY_LABEL[c.body]} · {c.fuels.join(', ')} · {c.seats} seats{c.ncap ? ` · ${c.ncap}-star NCAP` : ''}</p>
                  <p className="text-sm text-ink-2">{list.metric ? list.metric(c) : c.pros[0]}</p>
                </div>
                <div className="sm:text-right">
                  <p className="font-bold tabular-nums">{priceRange(c.price)}</p>
                  <p className="text-sm text-fg-secondary">MCO score <b className="text-ink">{mcoScore(c)}</b></p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-fg-secondary">How we rank: the MCO score weighs safety (32%), real-world efficiency (22%), space (18%), value for money (18%) and the depth of owner data (10%).</p>
      </div>
    )
  }
  if (!art) return <NotFound />
  return (
    <article className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Guides', '/guides'], [art.title]]} />
      <div className="mx-auto max-w-3xl">
        <p className="text-sm text-fg-secondary">{art.group} · {fmtDate(art.date)}</p>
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
          <div className="text-fg mt-10 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-accent-100 bg-accent-50 p-6">
            <p className="text-lg font-bold">Put your own numbers in</p>
            <Link to={art.tool[1]} className="btn-primary">{art.tool[0]}</Link>
          </div>
        )}
      </div>
    </article>
  )
}
