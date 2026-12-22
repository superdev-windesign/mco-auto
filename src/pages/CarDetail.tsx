import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { brandBySlug } from '../data/brands'
import { BODY_LABEL, FUEL_UNIT, type CarModel, type Fuel } from '../data/cars'
import { CITIES, stateByCode } from '../data/states'
import Gallery from '../components/Gallery'
import { imagesFor } from '../components/CarPic'
import CarArt from '../components/CarArt'
import { Breadcrumb, CarCard, Check, Faq, StateSelect, StatusBadge, WishButton } from '../components/ui'
import { EmiCalc, LeadModal, OnRoadTable, waLink } from '../components/widgets'
import { onRoad, ownership, realMileage, defaultFuelPrice, type Variant } from '../lib/calc'
import { fmtDate, inr, lakh, priceRange } from '../lib/format'
import { variants, useCar, useCars, useTitle } from '../lib/hooks'
import { mcoScore, safetyScore, spaceScore, effScore } from '../lib/score'
import { featureList, specGroups } from '../lib/specs'
import { addReport, toggleCompare, useDB, useUser, viewed, type LeadType } from '../lib/store'
import NotFound from './NotFound'

const SECTIONS: [string, string][] = [
  ['price', 'Price'],
  ['variants', 'Variants'],
  ['emi', 'EMI'],
  ['specs', 'Specs'],
  ['colours', 'Colours'],
  ['mileage', 'Real mileage'],
  ['verdict', 'Verdict'],
  ['faq', 'FAQ'],
]

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

function groupKey(v: Variant) {
  return `${v.fuel} ${v.trans === 'Manual' ? 'Manual' : v.trans === 'Automatic' ? 'Automatic (AT)' : v.trans}`
}

function MileageBlock({ car }: { car: CarModel }) {
  const user = useUser()
  const all = useDB((d) => d.reports)
  const approved = useMemo(() => all.filter((r) => r.car === car.slug && r.status === 'approved'), [all, car.slug])
  const mine = useMemo(() => all.filter((r) => r.car === car.slug && r.status === 'pending' && r.userId && r.userId === user?.id), [all, car.slug, user])
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)
  const [f, setF] = useState({ fuel: car.fuels[0] as Fuel, city: '', highway: '', kms: '', note: '', name: user?.name ?? '' })
  const [err, setErr] = useState('')
  const ev = f.fuel === 'Electric'
  const unit = FUEL_UNIT[f.fuel]
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const city = parseFloat(f.city)
    const hw = parseFloat(f.highway)
    const lim = ev ? [50, 900] : f.fuel === 'CNG' ? [8, 45] : [4, 40]
    if (!(city >= lim[0] && city <= lim[1]) || !(hw >= lim[0] && hw <= lim[1])) return setErr(`Enter realistic values between ${lim[0]} and ${lim[1]} ${unit}.`)
    if (!f.name.trim()) return setErr('Please add your name.')
    addReport({ car: car.slug, fuel: f.fuel, city, highway: hw, kms: parseInt(f.kms) || 0, note: f.note.trim(), name: f.name.trim() })
    setSent(true)
    setOpen(false)
  }
  const claimed = car.mileage[car.fuels[0]]
  return (
    <section id="mileage" className="scroll-mt-32">
      <h2 className="h-sec">Real mileage from owners</h2>
      <p className="mt-1 text-fg-secondary">Certified figures come from lab tests. Owner reports show what you can expect on real roads.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-sm text-fg-secondary">Claimed ({car.fuels[0]})</p>
          <p className="font-display text-2xl font-semibold tabular-nums">{claimed} <span className="text-base font-semibold">{FUEL_UNIT[car.fuels[0]]}</span></p>
        </div>
        <div className="card border-good! bg-good-soft p-4">
          <p className="text-sm text-fg-secondary">Owners: city</p>
          <p className="font-display text-2xl font-semibold tabular-nums text-good">{car.owner ? car.owner.city : '—'} <span className="text-base font-semibold">{car.owner ? FUEL_UNIT[car.fuels[0]] : ''}</span></p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-fg-secondary">Owners: highway</p>
          <p className="font-display text-2xl font-semibold tabular-nums">{car.owner ? car.owner.highway : '—'} <span className="text-base font-semibold">{car.owner ? FUEL_UNIT[car.fuels[0]] : ''}</span></p>
        </div>
      </div>
      <p className="mt-2 text-sm text-fg-secondary">
        {car.owner ? `Based on ${car.owner.reports} owner reports${car.fuels.length > 1 ? ` for the ${car.fuels[0].toLowerCase()} version` : ''}. City use is typically ${Math.round((1 - car.owner.city / (claimed ?? car.owner.city)) * 100)}% below the claim.` : 'Not enough owner reports yet. Be the first to add one.'}
      </p>
      {approved.length > 0 && (
        <ul className="mt-4 grid gap-2">
          {approved.slice(0, 5).map((r) => (
            <li key={r.id} className="card flex flex-wrap items-center gap-x-4 gap-y-1 p-3 text-sm">
              <span className="font-semibold">{r.name}</span>
              <span className="tag">{r.fuel}</span>
              <span>City <b className="tabular-nums">{r.city}</b> · Highway <b className="tabular-nums">{r.highway}</b> {FUEL_UNIT[r.fuel]}</span>
              {r.kms > 0 && <span className="text-fg-secondary">{r.kms.toLocaleString('en-IN')} km driven</span>}
              {r.note && <span className="w-full text-fg-secondary">"{r.note}"</span>}
            </li>
          ))}
        </ul>
      )}
      {sent || mine.length ? (
        <p className="mt-4 rounded-xl bg-good-soft p-3 text-sm font-semibold text-good">Thanks! Your report is pending review and will appear once approved.</p>
      ) : (
        <button className="btn-ghost mt-4" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? 'Cancel' : `Own a ${car.name}? Add your mileage`}
        </button>
      )}
      {open && (
        <form onSubmit={submit} className="card mt-3 grid gap-3 p-4 sm:grid-cols-2" noValidate>
          <label>
            <span className="label">Fuel</span>
            <select className="input" value={f.fuel} onChange={(e) => setF({ ...f, fuel: e.target.value as Fuel })}>
              {car.fuels.map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
          <label>
            <span className="label">Your name</span>
            <input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          </label>
          <label>
            <span className="label">City {ev ? 'range (km)' : `mileage (${unit})`}</span>
            <input className="input" inputMode="decimal" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} />
          </label>
          <label>
            <span className="label">Highway {ev ? 'range (km)' : `mileage (${unit})`}</span>
            <input className="input" inputMode="decimal" value={f.highway} onChange={(e) => setF({ ...f, highway: e.target.value })} />
          </label>
          <label>
            <span className="label">Kilometres driven</span>
            <input className="input" inputMode="numeric" value={f.kms} onChange={(e) => setF({ ...f, kms: e.target.value })} />
          </label>
          <label>
            <span className="label">Notes (optional)</span>
            <input className="input" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="AC on, mostly traffic…" />
          </label>
          {err && <p className="text-sm font-semibold text-brand sm:col-span-2" role="alert">{err}</p>}
          <button className="btn-primary sm:col-span-2">Submit report</button>
        </form>
      )}
    </section>
  )
}

export default function CarDetail() {
  const { slug } = useParams()
  const car = useCar(slug)
  const cars = useCars()
  const code = useDB((d) => d.stateCode)
  const compareIds = useDB((d) => d.compare)
  const news = useDB((d) => d.news)
  const [sp, setSp] = useSearchParams()
  const [colour, setColour] = useState(0)
  const [lead, setLead] = useState<LeadType | null>(null)
  const [copied, setCopied] = useState(false)
  const b = car ? brandBySlug(car.brand) : undefined
  useTitle(car ? `${b?.name} ${car.name} price, variants, on-road price & mileage` : 'Car not found')
  useEffect(() => {
    if (car) viewed(car.slug)
    setColour(0)
  }, [car?.slug]) // eslint-disable-line react-hooks/exhaustive-deps

  const vs = useMemo(() => (car ? variants(car) : []), [car])
  if (!car || !b) return <NotFound />
  const upcoming = car.status === 'upcoming'
  const v = vs.find((x) => x.id === sp.get('v')) ?? vs[0]
  const st = stateByCode(code)
  const or = onRoad(v?.price ?? car.price[0], v?.fuel ?? car.fuels[0], code)
  const groups = vs.reduce<Record<string, Variant[]>>((acc, x) => ((acc[groupKey(x)] ||= []).push(x), acc), {})
  const rivals = car.rivals.map((s) => cars.find((c) => c.slug === s)).filter(Boolean) as CarModel[]
  const related = news.filter((n) => n.cars.includes(car.slug))
  const inCompare = compareIds.filter((id) => id.startsWith(car.slug + '--'))
  const own = v ? ownership({ onRoad: or.total, fuel: v.fuel, mileage: realMileage(car, v.fuel), kmPerYear: 12000, years: 5, fuelPrice: v.fuel === 'Electric' ? defaultFuelPrice('Electric') : defaultFuelPrice(v.fuel) }) : null
  const score = mcoScore(car)
  const selectVariant = (id: string) => {
    const n = new URLSearchParams(sp)
    n.set('v', id)
    setSp(n, { replace: true })
  }
  const features = v ? featureList(car, v) : []
  const prevFeatures = (x: Variant, i: number, arr: Variant[]) => {
    if (i === 0) return featureList(car, x).slice(0, 4)
    const before = new Set(featureList(car, arr[i - 1]))
    return featureList(car, x).filter((f) => !before.has(f)).slice(0, 4)
  }
  const fuelSummary = car.fuels.map((f) => `${f} (${car.mileage[f]} ${FUEL_UNIT[f]})`).join(', ')

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="bg-paper">
        <div className="wrap py-6 sm:py-8">
          <Breadcrumb items={[['Home', '/'], [b.name, `/brand/${b.slug}`], [car.name]]} />
          <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <div className="relative rounded-3xl bg-white p-4 sm:p-6">
                <div className="absolute left-4 top-4 flex gap-1.5"><StatusBadge car={car} /></div>
                <div className="absolute right-4 top-4 flex gap-2">
                  <WishButton slug={car.slug} />
                  <button
                    className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white hover:border-ink"
                    aria-label="Copy link to this car"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(window.location.href)
                        setCopied(true)
                        setTimeout(() => setCopied(false), 1800)
                      } catch {
                        /* clipboard blocked */
                      }
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1" /></svg>
                  </button>
                  {copied && <span className="absolute right-0 top-12 whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-xs text-white">Link copied</span>}
                </div>
                {imagesFor(car.slug).length ? (
                  <div className="mt-6"><Gallery car={car} /></div>
                ) : (
                  <CarArt body={car.body} color={car.colours[colour]?.[1]} className="mx-auto mt-6 w-full max-w-[560px]" label={`${b.name} ${car.name} in ${car.colours[colour]?.[0]}`} />
                )}
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                  {car.colours.map(([n, c], i) => (
                    <button key={n} title={n} aria-label={n} aria-pressed={i === colour} onClick={() => setColour(i)} className={`h-8 w-8 rounded-full border-2 transition ${i === colour ? 'scale-110 border-ink' : 'border-white ring-1 ring-line'}`} style={{ background: c }} />
                  ))}
                </div>
                <p className="mt-2 text-center text-sm text-fg-secondary">{car.colours.length} colours · {car.colours[colour]?.[0]}</p>
              </div>
            </div>
            <div>
              <p className="font-semibold text-fg-secondary">{b.name}</p>
              <h1 className="text-[34px] font-semibold leading-tight sm:text-[44px]">{car.name}</h1>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="tag">{BODY_LABEL[car.body]}</span>
                {car.fuels.map((f) => <span key={f} className="tag">{f}</span>)}
                {car.trans.map((t) => <span key={t} className="tag">{t}</span>)}
                <span className="tag">{car.seats} seats</span>
                {car.ncap > 0 && <span className="tag !bg-good-soft !text-good">{car.ncap}-star NCAP</span>}
              </div>
              {upcoming && <p className="text-fg mt-3 rounded-xl border border-accent-100 bg-accent-50 p-3 text-sm">Expected launch: <b>{car.expected}</b>. Prices and specs are estimates. Shortlist it to get an alert at launch.</p>}

              <div className="mt-5 card p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-fg-secondary">{upcoming ? 'Expected price' : 'Ex-showroom price'}</p>
                    <p className="font-display text-3xl font-semibold tabular-nums">{priceRange(car.price)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-fg-secondary">MCO score</p>
                    <p className="font-display text-3xl font-semibold text-brand tabular-nums">{score}<span className="text-base text-fg-secondary">/10</span></p>
                  </div>
                </div>
                {!upcoming && v && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <label>
                      <span className="label">Variant</span>
                      <select className="input" value={v.id} onChange={(e) => selectVariant(e.target.value)}>
                        {vs.map((x) => (
                          <option key={x.id} value={x.id}>{x.name} · {lakh(x.price)}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span className="label">State / UT</span>
                      <StateSelect id="state-car" />
                    </label>
                  </div>
                )}
                <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4">
                  <div>
                    <dt className="text-xs text-fg-secondary">Ex-showroom</dt>
                    <dd className="font-bold tabular-nums">{lakh(v?.price ?? car.price[0])}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-fg-secondary">On-road, {st.name}</dt>
                    <dd className="font-bold tabular-nums text-brand">{lakh(or.total / 100000)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-fg-secondary">{car.fuels[0] === 'Electric' ? 'Claimed range' : 'Claimed mileage'}</dt>
                    <dd className="font-bold tabular-nums">{car.mileage[v?.fuel ?? car.fuels[0]]} {FUEL_UNIT[v?.fuel ?? car.fuels[0]]}</dd>
                  </div>
                </dl>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <button className="btn-primary" onClick={() => setLead('quote')}>Get best price</button>
                  <button className="btn-dark" onClick={() => setLead('test-drive')}>Book test drive</button>
                  <a className="btn-wa" href={waLink(`Hi MCO Auto, I want the best price for ${b.name} ${car.name}${v ? ' ' + v.name : ''} in ${st.name}.`)} target="_blank" rel="noreferrer" onClick={() => setLead(null)}>
                    WhatsApp enquiry
                  </a>
                  {v && (
                    <button className="btn-ghost" onClick={() => toggleCompare(v.id)}>
                      {compareIds.includes(v.id) ? '✓ Added to compare' : 'Add to compare'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Sticky section nav ---------- */}
      <nav className="sticky top-16 z-30 border-b border-line bg-white/95 backdrop-blur md:top-[100px]" aria-label="Sections">
        <div className="wrap flex gap-1 overflow-x-auto py-2">
          {SECTIONS.filter(([id]) => !(upcoming && (id === 'variants' || id === 'emi'))).map(([id, l]) => (
            <button key={id} className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold text-ink-2 hover:bg-paper" onClick={() => go(id)}>
              {l}
            </button>
          ))}
        </div>
      </nav>

      <div className="wrap grid gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid min-w-0 gap-14">
          {/* Price */}
          <section id="price" className="scroll-mt-32">
            <h2 className="h-sec">{car.name} on-road price in {st.name}</h2>
            <p className="mt-1 text-fg-secondary">
              {v ? <>For the <b>{v.name}</b> variant. </> : null}Change the state to see road tax and charges where you will register the car.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_240px]">
              <OnRoadTable ex={v?.price ?? car.price[0]} fuel={v?.fuel ?? car.fuels[0]} />
              <div className="grid content-start gap-3">
                <label>
                  <span className="label">State / UT</span>
                  <StateSelect id="state-price" />
                </label>
                <div className="rounded-2xl bg-paper p-4 text-sm">
                  <p className="font-semibold">Price in your city</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {CITIES.map((c) => (
                      <Link key={c.slug} to={`/car/${car.slug}/price-in/${c.slug}`} className="chip !min-h-8 text-xs">{c.name}</Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Variants */}
          {!upcoming && (
            <section id="variants" className="scroll-mt-32">
              <h2 className="h-sec">{car.name} variants and prices</h2>
              <p className="mt-1 text-fg-secondary">{vs.length} variants. Tick up to 4 to compare, or tap a name to see its specs and on-road price.</p>
              <div className="mt-4 grid gap-6">
                {Object.entries(groups).map(([g, list]) => (
                  <div key={g}>
                    <h3 className="mb-2 font-display text-lg font-semibold">{g}</h3>
                    <div className="overflow-x-auto rounded-2xl border border-line">
                      <table className="tbl">
                        <thead>
                          <tr>
                            <th>Variant</th>
                            <th className="hidden md:table-cell">Key additions</th>
                            <th className="num">Ex-showroom</th>
                            <th className="num">On-road ({st.code})</th>
                            <th className="text-center">Compare</th>
                          </tr>
                        </thead>
                        <tbody>
                          {list.map((x, i) => (
                            <tr key={x.id} className={x.id === v?.id ? 'bg-brand-soft/60' : ''}>
                              <td>
                                <button className="text-left font-semibold hover:text-brand" onClick={() => { selectVariant(x.id); go('price') }}>{x.name}</button>
                              </td>
                              <td className="hidden text-xs text-fg-secondary md:table-cell">{prevFeatures(x, i, list).join(', ') || '—'}</td>
                              <td className="num">{lakh(x.price)}</td>
                              <td className="num font-semibold">{lakh(onRoad(x.price, x.fuel, code).total / 100000)}</td>
                              <td className="text-center">
                                <input type="checkbox" checked={compareIds.includes(x.id)} onChange={() => toggleCompare(x.id)} aria-label={`Compare ${x.name}`} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-paper p-4">
                <p className="font-semibold">Compare variants ({compareIds.length}/4 selected{inCompare.length ? `, ${inCompare.length} of this car` : ''})</p>
                <Link to={`/compare?v=${compareIds.join(',')}`} className={`btn-primary !min-h-10 text-sm ${compareIds.length < 2 ? 'pointer-events-none opacity-50' : ''}`}>Compare now</Link>
                <Link to={`/compare?v=${compareIds.join(',')}`} className="link text-sm">+ Add another car</Link>
              </div>
            </section>
          )}

          {/* EMI */}
          {!upcoming && v && (
            <section id="emi" className="scroll-mt-32">
              <h2 className="h-sec">EMI calculator</h2>
              <p className="mt-1 text-fg-secondary">Based on the {st.name} on-road price of {v.name}: <b>{inr(or.total)}</b>.</p>
              <div className="mt-4 card p-4 sm:p-6">
                <EmiCalc key={v.id + code} price={or.total} />
              </div>
              <button className="link mt-3 text-sm" onClick={() => setLead('loan')}>Check car loan offers from partner banks →</button>
            </section>
          )}

          {/* Specs */}
          <section id="specs" className="scroll-mt-32">
            <h2 className="h-sec">Specifications & features{v ? ` · ${v.name}` : ''}</h2>
            <div className="mt-4 grid gap-3">
              {specGroups(car, v ?? null).map((g, i) => (
                <details key={g.title} open={i < 2} className="card group overflow-hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-display text-lg font-semibold">
                    {g.title}
                    <span className="text-brand transition group-open:rotate-45">＋</span>
                  </summary>
                  <table className="tbl">
                    <tbody>
                      {g.rows.map(([k, val]) => (
                        <tr key={k}>
                          <td className="w-1/2 text-fg-secondary">{k}</td>
                          <td className="font-medium">{typeof val === 'boolean' ? <Check on={val} /> : val}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              ))}
            </div>
          </section>

          {/* Colours */}
          <section id="colours" className="scroll-mt-32">
            <h2 className="h-sec">{car.name} colours</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {car.colours.map(([n, c], i) => (
                <button key={n} onClick={() => { setColour(i); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="card flex items-center gap-3 p-3 text-left hover:border-ink">
                  <span className="h-10 w-10 shrink-0 rounded-full ring-1 ring-line" style={{ background: c }} />
                  <span className="text-sm font-semibold">{n}</span>
                </button>
              ))}
            </div>
          </section>

          <MileageBlock car={car} />

          {/* Verdict */}
          <section id="verdict" className="scroll-mt-32">
            <h2 className="h-sec">MCO verdict</h2>
            <div className="text-fg mt-4 rounded-3xl border border-accent-100 bg-accent-50 p-5 sm:p-7">
              <p className="text-lg leading-relaxed">
                The {b.name} {car.name} is a {car.seats}-seat {BODY_LABEL[car.body].toLowerCase()} priced {priceRange(car.price)} ex-showroom, offered with {fuelSummary}.
                {car.ncap ? ` It carries a ${car.ncap}-star crash-test rating.` : ' It has not been crash-tested in its current form.'}
                {car.owner ? ` Owners report about ${car.owner.city} ${FUEL_UNIT[car.fuels[0]]} in the city.` : ''}
                {rivals.length ? ` Its main rivals are the ${rivals.slice(0, 3).map((r) => r.name).join(', ')}.` : ''}
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-4">
                {[
                  ['Safety', safetyScore(car)],
                  ['Efficiency', effScore(car)],
                  ['Space', spaceScore(car)],
                  ['Overall', (score - 5) / 5],
                ].map(([k, val]) => (
                  <div key={k as string}>
                    <p className="text-sm text-fg-secondary">{k}</p>
                    <div className="mt-1 h-2 rounded-full bg-white/20"><div className="h-full rounded-full bg-brand" style={{ width: `${Math.round((val as number) * 100)}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="card p-5">
                <h3 className="font-display text-lg font-semibold text-good">What we like</h3>
                <ul className="mt-2 grid gap-1.5">{car.pros.map((p) => <li key={p} className="flex gap-2"><span className="text-good">＋</span>{p}</li>)}</ul>
              </div>
              <div className="card p-5">
                <h3 className="font-display text-lg font-semibold text-brand">What could be better</h3>
                <ul className="mt-2 grid gap-1.5">{car.cons.map((p) => <li key={p} className="flex gap-2"><span className="text-brand">－</span>{p}</li>)}</ul>
              </div>
            </div>
            {own && (
              <div className="mt-4 card flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <p className="text-sm text-fg-secondary">5-year cost to own ({v?.name}, 12,000 km/yr)</p>
                  <p className="font-display text-2xl font-semibold tabular-nums">{lakh(own.total / 100000)} <span className="text-base font-semibold text-fg-secondary">· ₹{own.perKm.toFixed(1)}/km</span></p>
                  <p className="text-xs text-fg-secondary">Fuel {lakh(own.fuelCost / 100000)} · Service {lakh(own.service / 100000)} · Insurance {lakh(own.insurance / 100000)} · Depreciation {lakh(own.depreciation / 100000)}</p>
                </div>
                <Link to={`/tools/ownership-cost?car=${car.slug}`} className="btn-ghost">Customise in Ownership cost tool</Link>
              </div>
            )}
          </section>

          {/* FAQ */}
          <section id="faq" className="scroll-mt-32">
            <h2 className="h-sec">{car.name} FAQs</h2>
            <div className="mt-4">
              <Faq
                items={[
                  [`What is the price of the ${b.name} ${car.name}?`, `The ${car.name} is priced ${priceRange(car.price)} ex-showroom${upcoming ? ' (expected)' : ''}.`],
                  [`What is the on-road price of the ${car.name} in ${st.name}?`, `The base ${v?.name ?? ''} variant costs about ${inr(or.total)} on-road in ${st.name}, including ${or.taxRate}% road tax, registration, insurance${or.tcs ? ', TCS' : ''} and FASTag.`],
                  [`What is the mileage of the ${car.name}?`, `Claimed: ${fuelSummary}.${car.owner ? ` Owners report ${car.owner.city} in the city and ${car.owner.highway} on the highway.` : ''}`],
                  [`Which fuel and gearbox options does the ${car.name} get?`, `Fuel: ${car.fuels.join(', ')}. Transmission: ${car.trans.join(', ')}.`],
                  [`What are the ${car.name}'s rivals?`, rivals.length ? `The ${rivals.map((r) => `${brandBySlug(r.brand)?.name} ${r.name}`).join(', ')}.` : 'It has few direct rivals in India.'],
                  [`How safe is the ${car.name}?`, `${car.ncap ? `${car.ncap}-star NCAP rating, ` : 'Not yet crash-tested, '}with up to ${car.airbags} airbags${features.includes('Level-2 ADAS') ? ' and Level-2 ADAS on top variants' : ''}.`],
                ]}
              />
            </div>
          </section>
        </div>

        {/* ---------- Sidebar ---------- */}
        <aside className="grid content-start gap-6">
          <div className="card p-5 lg:sticky lg:top-44">
            <p className="font-display text-lg font-semibold">Interested in the {car.name}?</p>
            <p className="mt-1 text-sm text-fg-secondary">Get the best price from verified dealers in your city, or book a free test drive at home.</p>
            <div className="mt-4 grid gap-2">
              <button className="btn-primary" onClick={() => setLead('quote')}>Get best price</button>
              <button className="btn-dark" onClick={() => setLead('test-drive')}>Book test drive</button>
              <button className="btn-wa" onClick={() => setLead('whatsapp')}>WhatsApp us</button>
            </div>
          </div>
          {rivals.length > 0 && (
            <div>
              <p className="mb-3 font-display text-lg font-semibold">Compare with rivals</p>
              <div className="grid gap-2">
                {rivals.map((r) => (
                  <Link key={r.slug} to={`/compare/${car.slug}-vs-${r.slug}`} className="card flex items-center justify-between gap-2 p-3 text-sm hover:border-ink">
                    <span>{car.name} <b className="text-brand">vs</b> {r.name}</span>
                    <span className="text-fg-secondary">→</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {related.length > 0 && (
            <div>
              <p className="mb-3 font-display text-lg font-semibold">Latest {car.name} news</p>
              <ul className="grid gap-3">
                {related.map((n) => (
                  <li key={n.slug}>
                    <Link to={`/news/${n.slug}`} className="font-semibold hover:text-brand">{n.title}</Link>
                    <p className="text-xs text-fg-secondary">{fmtDate(n.date)} · {n.cat}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {rivals.length > 0 && (
        <section className="wrap pb-6">
          <h2 className="h-sec mb-5">Similar cars</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {rivals.slice(0, 4).map((r) => <CarCard key={r.slug} car={r} />)}
          </div>
        </section>
      )}

      {lead && <LeadModal open onClose={() => setLead(null)} type={lead} car={car} variant={v?.name} />}
    </div>
  )
}
