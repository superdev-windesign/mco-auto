import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Accordion, AccordionItem, ArrowRightIcon, Button, CalculatorIcon, CheckIcon, Chip, IconButton, LinkIcon, MinusIcon, PlusIcon, ProgressBar } from '@agenticuix/react'
import { brandBySlug } from '../data/brands'
import { BODY_LABEL, FUEL_UNIT, type CarModel, type Fuel, NOT_OFFERED } from '../data/cars'
import { pairSlug } from '../data/pairs'
import { stateByCode } from '../data/states'
import { ArticleRow, Reads } from '../components/Articles'
import Gallery from '../components/Gallery'
import { colourImages, imagesFor, smallSrc } from '../components/CarPic'
import CarPic from '../components/CarPic'
import CityLinks from '../components/CityLinks'
import { Pill, SelectBox, TextBox, Tick } from '../components/form'
import { BrandLogo, Breadcrumb, CarCard, Check, Faq, NcapChip, StateSelect, StatusBadge, TableCard, WishButton } from '../components/ui'
import { EmiCalc, LeadModal, OnRoadTable, WA_NUMBER, waLink } from '../components/widgets'
import { carItems, track } from '../lib/analytics'
import { pick, useArticles } from '../lib/articles'
import { onRoad, ownership, realMileage, roadFigure, defaultFuelPrice, type Variant, seatLabel } from '../lib/calc'
import { inr, lakh, monthLabel, priceRange } from '../lib/format'
import { variants, useCar, useCars, useTitle } from '../lib/hooks'
import { mcoScore, safetyScore, spaceScore, effScore } from '../lib/score'
import { carAnswer, seoFor } from '../lib/seo'
import { claimedFor, claimedSpan, featureList, specGroups } from '../lib/specs'
import { addReport, toggleCompare, useDB, useUser, viewed, type LeadType } from '../lib/store'
import NotFound from './NotFound'

const SECTIONS: [string, string][] = [
  ['price', 'Price'],
  ['variants', 'Variants'],
  ['emi', 'EMI'],
  ['specs', 'Specs'],
  ['colours', 'Colours'],
  ['mileage', 'Mileage'],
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
  const [busy, setBusy] = useState(false)
  const ev = f.fuel === 'Electric'
  const unit = FUEL_UNIT[f.fuel]
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    const city = parseFloat(f.city)
    const hw = parseFloat(f.highway)
    const lim = ev ? [50, 900] : f.fuel === 'CNG' ? [8, 45] : [4, 40]
    if (!(city >= lim[0] && city <= lim[1]) || !(hw >= lim[0] && hw <= lim[1])) return setErr(`Enter realistic values between ${lim[0]} and ${lim[1]} ${unit}.`)
    const kms = parseInt(f.kms.replace(/\D/g, ''))
    if (!(kms > 0)) return setErr('Please add how many km the car has been driven.')
    if (!f.name.trim()) return setErr('Please add your name.')
    setErr('')
    setBusy(true)
    try {
      await addReport({ car: car.slug, fuel: f.fuel, city, highway: hw, kms, note: f.note.trim(), name: f.name.trim() })
      setSent(true)
      setOpen(false)
    } catch (x) {
      setErr((x as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section id="mileage" className="scroll-mt-36">
      <h2 className="h-sec">Mileage</h2>
      <p className="mt-1.5 text-fg-secondary">Claimed figures come from lab tests. Real roads usually give less, so ask an owner before you decide.</p>
      <TableCard className="mt-5">
        <thead>
          <tr>
            <th>Fuel</th>
            <th className="num">Claimed</th>
            <th className="num">Our real-world estimate</th>
          </tr>
        </thead>
        <tbody>
          {car.fuels.map((x) => (
            <tr key={x}>
              <td className="font-semibold">{x}</td>
              <td className="num">{claimedSpan(car, x)}</td>
              <td className="num">{roadFigure(car, x) ?? '—'} {roadFigure(car, x) ? FUEL_UNIT[x] : ''}</td>
            </tr>
          ))}
        </tbody>
      </TableCard>
      {approved.length > 0 && (
        <>
          <h3 className="mb-3 mt-6 text-lg font-semibold">What owners get</h3>
          <TableCard minWidth={560}>
            <thead>
              <tr>
                <th>Owner</th>
                <th>Fuel</th>
                <th className="num">City</th>
                <th className="num">Highway</th>
                <th className="num">Driven</th>
              </tr>
            </thead>
            <tbody>
              {approved.slice(0, 5).map((r) => (
                <tr key={r.id}>
                  <td>
                    <span className="font-semibold">{r.name}</span>
                    {r.note && <span className="block text-sm text-fg-secondary">{r.note}</span>}
                  </td>
                  <td>{r.fuel}</td>
                  <td className="num">{r.city} {FUEL_UNIT[r.fuel]}</td>
                  <td className="num">{r.highway} {FUEL_UNIT[r.fuel]}</td>
                  <td className="num">{r.kms > 0 ? `${r.kms.toLocaleString('en-IN')} km` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </TableCard>
        </>
      )}
      {sent || mine.length ? (
        <p className="mt-4 rounded-tile bg-status-success p-4 text-sm font-medium text-status-success-text">Thanks! Your report is pending review and will appear once approved.</p>
      ) : (
        <Button variant="secondary" className="mt-4" onPress={() => setOpen(!open)} aria-expanded={open}>
          {open ? 'Cancel' : `Own ${/^[AEIO]/.test(car.name) ? 'an' : 'a'} ${car.name}? Add your mileage`}
        </Button>
      )}
      {open && (
        <form onSubmit={submit} className="card mt-4 grid gap-4 p-5 sm:grid-cols-2" noValidate>
          <SelectBox label="Fuel" value={f.fuel} onChange={(e) => setF({ ...f, fuel: e.target.value as Fuel })}>
            {car.fuels.map((x) => <option key={x}>{x}</option>)}
          </SelectBox>
          <TextBox label="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <TextBox label={`City ${ev ? 'range (km)' : `mileage (${unit})`}`} inputMode="decimal" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} />
          <TextBox label={`Highway ${ev ? 'range (km)' : `mileage (${unit})`}`} inputMode="decimal" value={f.highway} onChange={(e) => setF({ ...f, highway: e.target.value })} />
          <TextBox label="Kilometres driven" inputMode="numeric" value={f.kms} onChange={(e) => setF({ ...f, kms: e.target.value })} />
          <TextBox label="Notes (optional)" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="AC on, mostly traffic" />
          {err && <p className="text-sm font-medium text-status-danger-text sm:col-span-2" role="alert">{err}</p>}
          <button className="btn-primary sm:col-span-2" disabled={busy}>{busy ? 'Sending...' : 'Submit report'}</button>
        </form>
      )}
    </section>
  )
}

/** Section links that follow the page as it scrolls. */
function SectionNav({ items }: { items: [string, string][] }) {
  const [on, setOn] = useState(items[0]?.[0])
  const key = items.map((x) => x[0]).join()
  useEffect(() => {
    const seen = () => {
      let cur = key.split(',')[0]
      for (const id of key.split(',')) if ((document.getElementById(id)?.getBoundingClientRect().top ?? 1e9) < 180) cur = id
      setOn(cur)
    }
    seen()
    window.addEventListener('scroll', seen, { passive: true })
    return () => window.removeEventListener('scroll', seen)
  }, [key])
  return (
    <nav className="sticky top-16 z-30 border-y border-line bg-surface" aria-label="Sections">
      <div className="wrap flex gap-1 overflow-x-auto [scrollbar-width:none]">
        {items.map(([id, l]) => (
          // reuse-ok: page anchors, not tabs: they scroll and own no panel.
          <button
            key={id}
            type="button"
            aria-current={on === id ? 'true' : undefined}
            onClick={() => go(id)}
            className={`relative shrink-0 px-3 py-3.5 text-[15px] font-medium transition-colors duration-200 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-accent-600 after:transition-opacity after:duration-200 ${on === id ? 'text-fg after:opacity-100' : 'text-fg-secondary after:opacity-0 hover:text-fg'}`}
          >
            {l}
          </button>
        ))}
      </div>
    </nav>
  )
}

export default function CarDetail() {
  const { slug } = useParams()
  const car = useCar(slug)
  const cars = useCars()
  const code = useDB((d) => d.stateCode)
  const compareIds = useDB((d) => d.compare)
  const { list: articles } = useArticles()
  const [sp, setSp] = useSearchParams()
  const [lead, setLead] = useState<LeadType | null>(null)
  const [copied, setCopied] = useState(false)
  const b = car ? brandBySlug(car.brand) : undefined
  useTitle(car ? `${b?.name} ${car.name} price, variants, on-road price & mileage` : 'Car not found')
  useEffect(() => {
    if (!car) return
    viewed(car.slug)
    track('view_item', carItems({ slug: car.slug }))
  }, [car?.slug]) // eslint-disable-line react-hooks/exhaustive-deps

  const vs = useMemo(() => (car ? variants(car) : []), [car])
  const [group, setGroup] = useState('')
  if (!car || !b) return <NotFound />
  const upcoming = car.status === 'upcoming'
  const paints = colourImages(car.slug)
  const v = vs.find((x) => x.id === sp.get('v')) ?? vs[0]
  const st = stateByCode(code)
  const or = onRoad(v?.price ?? car.price[0], v?.fuel ?? car.fuels[0], code)
  const groups = vs.reduce<Record<string, Variant[]>>((acc, x) => ((acc[groupKey(x)] ||= []).push(x), acc), {})
  const groupNames = Object.keys(groups)
  const openGroup = group in groups ? group : v ? groupKey(v) : groupNames[0]
  const rivals = car.rivals.map((s) => cars.find((c) => c.slug === s)).filter(Boolean) as CarModel[]
  const related = pick(articles, cars, { cars: [car.slug] }, 4)
  const inCompare = compareIds.filter((id) => id.startsWith(car.slug + '--'))
  const own = v ? ownership({ onRoad: or.total, fuel: v.fuel, mileage: realMileage(car, v.fuel, v), kmPerYear: 12000, years: 5, fuelPrice: v.fuel === 'Electric' ? defaultFuelPrice('Electric') : defaultFuelPrice(v.fuel) }) : null
  const score = mcoScore(car)
  const selectVariant = (id: string) => {
    setGroup('')
    const n = new URLSearchParams(sp)
    n.set('v', id)
    setSp(n, { replace: true })
  }
  /** What this variant has that the trim below it does not. */
  const adds = (x: Variant) => {
    const below = x.trim > 0 ? new Set(featureList(car, { ...x, trim: x.trim - 1 })) : null
    return featureList(car, x).filter((f) => !below?.has(f)).slice(0, 4)
  }
  const fuelSummary = car.fuels.map((f) => `${f}${car.mileage[f] ? ` (${claimedSpan(car, f)})` : ''}`).join(', ')

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="wrap pb-8 pt-6">
        <Breadcrumb items={[['Home', '/'], [b.name, `/brand/${b.slug}`], [car.name]]} />
        <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_1fr]">
          <div className="card p-1.5 pb-3">
            {imagesFor(car.slug).length ? (
              <Gallery car={car} />
            ) : (
              <CarPic car={car} className="aspect-[16/10] w-full" />
            )}
          </div>
          <div>
            <div className="flex items-start gap-3">
              <BrandLogo slug={b.slug} size={56} />
              <div className="min-w-0 flex-1">
                <h1>
                  <span className="block text-fg-secondary">{b.name} </span>
                  <span className="block text-[32px] font-semibold leading-tight sm:text-[40px]">{car.name}</span>
                </h1>
              </div>
              <div className="flex shrink-0 gap-2">
                <WishButton slug={car.slug} className="!size-10" />
                <IconButton
                  icon={copied ? CheckIcon : LinkIcon}
                  aria-label={copied ? 'Link copied' : 'Copy link to this car'}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(window.location.href)
                      track('share', { method: 'Copy link', content_type: 'car' })
                      setCopied(true)
                      setTimeout(() => setCopied(false), 1800)
                    } catch {
                      /* clipboard blocked */
                    }
                  }}
                />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <StatusBadge car={car} />
              {!upcoming && <NcapChip car={car} />}
              <Chip variant="compact" color="gray">{BODY_LABEL[car.body]}</Chip>
              <Chip variant="compact" color="gray">{car.fuels.join(', ')}</Chip>
              <Chip variant="compact" color="gray">{car.trans.join(', ')}</Chip>
              <Chip variant="compact" color="gray">{seatLabel(car)}</Chip>
            </div>
            {upcoming && (
              <p className="mt-4 rounded-tile border border-line bg-surface p-4 text-sm text-fg">
                Not on sale yet, so the price and specs are estimates. Shortlist it to get an alert at launch.
              </p>
            )}

            <div className="card mt-5 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-fg-secondary">{upcoming ? 'Expected price' : 'Ex-showroom price'}</p>
                  <p className="mt-0.5 text-2xl font-semibold tabular-nums sm:text-3xl">{priceRange(car.price)}</p>
                </div>
                <div>
                  <p className="text-sm text-fg-secondary">{upcoming ? 'Expected launch' : 'Cosmo score'}</p>
                  <p className="mt-0.5 text-2xl font-semibold tabular-nums sm:text-3xl">{upcoming ? car.expected : <>{score}<span className="text-base font-normal text-fg-secondary"> of 10</span></>}</p>
                </div>
              </div>
              {!upcoming && v && (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <SelectBox label="Variant" value={v.id} onChange={(e) => selectVariant(e.target.value)}>
                    {vs.map((x) => (
                      <option key={x.id} value={x.id}>{`${x.name}, ${lakh(x.price)}`}</option>
                    ))}
                  </SelectBox>
                  <StateSelect id="state-car" label="State or UT" />
                </div>
              )}
              <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-line pt-4">
                {[
                  ['Ex-showroom', lakh(v?.price ?? car.price[0])],
                  [`On-road, ${st.name}`, lakh(or.total / 100000)],
                  [car.fuels[0] === 'Electric' ? 'Claimed range' : 'Claimed mileage', claimedFor(car, v ?? null)],
                ].map(([k, val]) => (
                  <div key={k} className="flex min-w-0 flex-col justify-between">
                    <dt className="text-sm text-fg-secondary">{k}</dt>
                    <dd className="mt-1 font-semibold tabular-nums">{val}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <Button variant="primary" onPress={() => setLead('quote')}>{upcoming ? 'Tell me at launch' : 'Get best price'}</Button>
                {!upcoming && <Button variant="secondary" onPress={() => setLead('test-drive')}>Book test drive</Button>}
                {WA_NUMBER && <a className="btn-wa" href={waLink(`Hi Motor Cosmo, ${upcoming ? `please tell me when the ${b.name} ${car.name} launches` : `I want the best price for ${b.name} ${car.name}${v ? ' ' + v.name : ''}`} in ${st.name}.`)} target="_blank" rel="noreferrer">
                  WhatsApp
                </a>}
                {v && (
                  <Button className={upcoming ? 'col-span-2' : ''} variant="secondary" leadingIcon={compareIds.includes(v.id) ? CheckIcon : PlusIcon} onPress={() => toggleCompare(v.id)}>
                    {compareIds.includes(v.id) ? 'In compare' : 'Compare'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <SectionNav items={SECTIONS.filter(([id]) => !(upcoming && ['variants', 'emi', 'colours', 'mileage'].includes(id)))} />

      <div className="wrap grid gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid min-w-0 gap-14">
          <section id="summary">
            <h2 className="h-sec">{b.name} {car.name} at a glance</h2>
            <p className="mt-3 text-lg leading-relaxed">{carAnswer(car)}</p>
            {car.checked && <p className="mt-2 text-sm text-fg-secondary">Prices and specs checked in <time dateTime={car.checked}>{monthLabel(car.checked)}</time>. Ex-showroom, Delhi.</p>}
          </section>

          {/* Price */}
          <section id="price" className="scroll-mt-36">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0 flex-1 basis-80">
                <h2 className="h-sec">{car.name} on-road price in {st.name}</h2>
                <p className="mt-1.5 text-fg-secondary">{v ? `For the ${v.name} variant. ` : ''}Pick the state where you will register the car.</p>
              </div>
              <StateSelect id="state-price" label="State or UT" className="!w-full sm:!w-56" />
            </div>
            <div className="mt-5">
              <OnRoadTable ex={v?.price ?? car.price[0]} fuel={v?.fuel ?? car.fuels[0]} />
            </div>
            <h3 className="mb-3 mt-8 text-xl font-semibold">Starting on-road price by city</h3>
            <CityLinks car={car} cols="sm:grid-cols-2 xl:grid-cols-3" />
          </section>

          {/* Variants */}
          {!upcoming && (
            <section id="variants" className="scroll-mt-36">
              <h2 className="h-sec">{car.name} variants and prices</h2>
              <p className="mt-1.5 text-fg-secondary">{vs.length} variants. Tick up to 4 to compare, or tap a name to see its specs and on-road price.</p>
              {groupNames.length > 1 && (
                <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Fuel and gearbox">
                  {groupNames.map((g) => (
                    <Pill key={g} on={g === openGroup} onClick={() => setGroup(g)}>
                      {g} <span className="tabular-nums">{groups[g].length}</span>
                    </Pill>
                  ))}
                </div>
              )}
              <div className="mt-4 grid gap-6">
                {[[openGroup, groups[openGroup] ?? []] as const].map(([g, list]) => (
                  <div key={g} className="rise">
                    {groupNames.length === 1 && <h3 className="mb-3 text-lg font-semibold">{g}</h3>}
                      <TableCard minWidth={300}>
                        <thead>
                          <tr>
                            <th className="md:min-w-44">Variant</th>
                            <th className="max-md:hidden">What it adds</th>
                            <th className="num max-sm:hidden">Ex-showroom</th>
                            <th className="num">On-road, {st.code}</th>
                            <th className="mid">Compare</th>
                          </tr>
                        </thead>
                        <tbody>
                          {list.map((x) => (
                            <tr key={x.id} className={x.id === v?.id ? 'is-on' : ''}>
                              <td>
                                <button type="button" className="text-start font-semibold transition-colors duration-200 hover:text-accent-700" onClick={() => { selectVariant(x.id); go('price') }}>{x.name}</button>
                              </td>
                              <td className="text-sm !text-fg-secondary max-md:hidden">{adds(x).join(', ') || '—'}</td>
                              <td className="num max-sm:hidden">{lakh(x.price)}</td>
                              <td className="num font-semibold">
                                {lakh(onRoad(x.price, x.fuel, code).total / 100000)}
                                <span className="block text-xs font-normal text-fg-secondary sm:hidden">{lakh(x.price)} ex-showroom</span>
                              </td>
                              <td className="mid">
                                <span className="flex justify-center"><Tick checked={compareIds.includes(x.id)} onChange={() => toggleCompare(x.id)} aria-label={`Compare ${x.name}`} /></span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </TableCard>
                  </div>
                ))}
              </div>
              <div className="card mt-4 flex flex-wrap items-center justify-between gap-3 p-4">
                <p className="font-medium">{compareIds.length} of 4 selected{inCompare.length ? `, ${inCompare.length} of this car` : ''}</p>
                {compareIds.length < 2 ? <button type="button" className="btn-primary" disabled>Compare now</button> : <Link to={`/compare?v=${compareIds.join(',')}`} className="btn-primary">Compare now</Link>}
              </div>
            </section>
          )}

          {/* EMI */}
          {!upcoming && v && (
            <section id="emi" className="scroll-mt-36">
              <h2 className="h-sec">EMI calculator</h2>
              <p className="mt-1.5 text-fg-secondary">Based on the {st.name} on-road price of {v.name}: <b>{inr(or.total)}</b>.</p>
              <div className="card mt-5 p-5 sm:p-6">
                <EmiCalc key={v.id + code} price={or.total} />
              </div>
              <Button variant="secondary" className="mt-4" leadingIcon={CalculatorIcon} onPress={() => setLead('loan')}>Ask for car loan offers</Button>
            </section>
          )}

          {/* Specs */}
          <section id="specs" className="scroll-mt-36">
            <h2 className="h-sec">Specifications and features</h2>
            {v && <p className="mt-1.5 text-fg-secondary">For the {v.name} variant.</p>}
            <div className="card mt-5 overflow-hidden px-5">
              <Accordion className="-my-px" allowsMultipleExpanded defaultExpandedKeys={specGroups(car, v ?? null).slice(0, 2).map((g) => g.title)}>
                {specGroups(car, v ?? null).map((g) => (
                  <AccordionItem key={g.title} id={g.title} title={g.title}>
                    <dl className="grid gap-x-10 sm:grid-cols-2">
                      {g.rows.map(([k, val]) => (
                        <div key={k} className="flex min-h-11 items-center justify-between gap-4 border-t border-line py-2.5">
                          <dt className="text-fg-secondary">{k}</dt>
                          <dd className="text-end font-medium text-fg">{typeof val === 'boolean' ? <Check on={val} /> : val}</dd>
                        </div>
                      ))}
                    </dl>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
            {!upcoming && <p className="mt-3 text-sm text-fg-secondary">A dash means we could not confirm it. “Some variants” means the car offers it, so ask the dealer from which variant.</p>}
          </section>

          {/* Colours */}
          {!upcoming && <section id="colours" className="scroll-mt-36">
            <h2 className="h-sec">{car.name} colours</h2>
            {paints.length > 0 ? (
              <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {paints.map((p) => (
                  <li key={p.src} className="card p-1.5">
                    <span className="well relative isolate block aspect-[16/10] overflow-hidden rounded-tile">
                      <span className="car-shadow absolute inset-x-[9%] bottom-[12%] -z-10 h-[9%]" aria-hidden />
                      <img src={smallSrc(p.src)} alt={`${car.name} in ${p.colour!.name}`} loading="lazy" className="absolute inset-x-[6%] bottom-[15%] h-[75%] w-[88%] object-contain object-bottom" />
                    </span>
                    <span className="block px-2 pb-1.5 pt-2 text-sm font-medium">{p.colour!.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {car.colours.map(([n, c]) => (
                <li key={n} className="card flex items-center gap-3 p-3">
                  <span className="size-11 shrink-0 rounded-control-md border border-line-field" style={{ background: c }} aria-hidden />
                  <span className="min-w-0 text-sm font-medium">{n}</span>
                </li>
              ))}
            </ul>
            )}
          </section>}

          {!upcoming && <MileageBlock car={car} />}

          {/* Verdict */}
          <section id="verdict" className="scroll-mt-36">
            <h2 className="h-sec">{upcoming ? 'What we know so far' : 'Our verdict'}</h2>
            <div className="card mt-5 p-5 sm:p-6">
              <p className="text-lg leading-relaxed">
                The {b.name} {car.name} is a {seatLabel(car).replace(/ seats$/, '')}-seat {BODY_LABEL[car.body].replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase())} {upcoming ? 'expected at about' : 'priced'} {priceRange(car.price)} ex-showroom, offered with {fuelSummary}.
                {car.ncap ? ` It carries a ${car.ncap}-star crash-test rating.` : upcoming ? '' : ' We found no Global or Bharat NCAP rating for it yet.'}
                {rivals.length ? ` Its main rivals are the ${rivals.slice(0, 3).map((r) => r.name).join(', ')}.` : ''}
              </p>
              {!upcoming && <div className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                {(
                  [
                    ['Safety', safetyScore(car)],
                    ['Efficiency', effScore(car)],
                    ['Space', spaceScore(car)],
                    ['Overall', (score - 5) / 5],
                  ] as [string, number][]
                ).map(([k, val]) => (
                  <div key={k}>
                    <p className="mb-2 flex justify-between text-sm"><span className="text-fg-secondary">{k}</span><span className="font-semibold tabular-nums">{(5 + val * 5).toFixed(1)}</span></p>
                    <ProgressBar aria-label={`${k}, out of 10`} value={50 + val * 50} size="sm" />
                  </div>
                ))}
              </div>}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {(
                [
                  [upcoming ? 'What looks good' : 'What we like', car.pros, CheckIcon, 'bg-status-success text-status-success-text'],
                  [upcoming ? 'What to wait for' : 'What could be better', car.cons, MinusIcon, 'bg-status-danger text-status-danger-text'],
                ] as const
              ).filter(([, list]) => list.length > 0).map(([h, list, Icon, tone]) => (
                <div key={h} className="card p-5">
                  <h3 className="text-lg font-semibold">{h}</h3>
                  <ul className="mt-3 grid gap-2.5">
                    {list.map((p) => (
                      <li key={p} className="flex gap-2.5">
                        <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${tone}`} aria-hidden><Icon className="size-3.5" /></span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {own && !upcoming && (
              <div className="card mt-4 p-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-sm text-fg-secondary">5-year cost to own ({v?.name}, 12,000 km a year{v ? ` at ${realMileage(car, v.fuel, v)} ${v.fuel === 'Electric' ? 'km per unit' : FUEL_UNIT[v.fuel]}` : ''})</p>
                    <p className="mt-0.5 text-2xl font-semibold tabular-nums">{lakh(own.total / 100000)} <span className="text-base font-normal text-fg-secondary">₹{own.perKm.toFixed(1)} per km</span></p>
                  </div>
                  <Link to={`/tools/ownership-cost?car=${car.slug}`} className="btn-ghost text-sm">Change the numbers</Link>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-line pt-4 sm:grid-cols-4">
                  {([['Fuel', own.fuelCost], ['Service', own.service], ['Insurance', own.insurance], ['Depreciation', own.depreciation]] as [string, number][]).map(([k, n]) => (
                    <div key={k}>
                      <dt className="text-sm text-fg-secondary">{k}</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums">{lakh(n / 100000)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </section>

          {/* FAQ */}
          <section id="faq" className="scroll-mt-36">
            <h2 className="h-sec">{car.name} FAQs</h2>
            <div className="mt-4">
              <Faq
                items={[
                  [`What is the price of the ${b.name} ${car.name}?`, upcoming ? `It is not on sale yet. We expect about ${priceRange(car.price)} ex-showroom.` : `The ${car.name} is priced ${priceRange(car.price)} ex-showroom.`],
                  [`What is the on-road price of the ${car.name} in ${st.name}?`, `The base ${v?.name ?? ''} variant costs about ${inr(or.total)} on-road in ${st.name}, including ${or.taxRate}% road tax, registration, insurance${or.tcs ? ', TCS' : ''} and FASTag.`],
                  ...(car.mileage[car.fuels[0]] ? [[`What is the mileage of the ${car.name}?`, `Claimed: ${fuelSummary}. These are lab figures, so expect less on real roads.`] as [string, string]] : []),
                  [`Which fuel and gearbox options does the ${car.name} get?`, `Fuel: ${car.fuels.join(', ')}. Transmission: ${car.trans.join(', ')}.`],
                  [`What are the ${car.name}'s rivals?`, rivals.length ? `The ${rivals.map((r) => `${brandBySlug(r.brand)?.name} ${r.name}`).join(', ')}.` : 'It has few direct rivals in India.'],
                  ...(upcoming ? [[`When will the ${car.name} launch in India?`, `We expect it around ${car.expected}. The date can change until ${b.name} confirms it.`] as [string, string]] : [[`How safe is the ${car.name}?`, `${car.ncap ? `${car.ncap}-star NCAP rating, ` : 'We found no NCAP rating for it yet. It comes '}with up to ${car.airbags} airbags${car.features?.adas !== undefined && car.features.adas !== NOT_OFFERED ? ' and ADAS on some variants' : ''}.`] as [string, string]]),
                ]}
              />
            </div>
          </section>
        </div>

        {/* ---------- Sidebar ---------- */}
        <aside className="flex flex-col gap-6">
          {rivals.length > 0 && (
            <div className="card p-5">
              <p className="text-lg font-semibold">Compare with rivals</p>
              <ul className="mt-2 divide-y divide-line">
                {rivals.map((r) => (
                  <li key={r.slug}>
                    <Link to={`/compare/${pairSlug(car.slug, r.slug)}`} rel={seoFor(`/compare/${pairSlug(car.slug, r.slug)}`)?.index ? undefined : 'nofollow'} className="group flex items-center gap-3 py-2.5">
                      <CarPic car={r} className="h-12 w-[76px] shrink-0" sizes="80px" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium transition-colors duration-200 group-hover:text-accent-700">{r.name}</span>
                        <span className="block truncate text-sm text-fg-secondary tabular-nums">from {lakh(r.price[0])}</span>
                      </span>
                      <ArrowRightIcon className="size-4 shrink-0 text-fg-tertiary" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {related.length > 0 && (
            <div className="card p-5">
              <p className="text-lg font-semibold">Read about the {car.name}</p>
              <ul className="mt-2 divide-y divide-line">
                {related.map((a) => (
                  <li key={a.slug}><ArticleRow a={a} className="py-3" /></li>
                ))}
              </ul>
            </div>
          )}
          <div className="card p-5 lg:sticky lg:top-36">
            <p className="text-lg font-semibold">Interested in the {car.name}?</p>
            <p className="mt-1.5 text-sm text-fg-secondary">{upcoming ? 'We will message you the day prices are out.' : 'Ask for the best price in your city, or book a test drive.'}</p>
            <div className="mt-4 grid gap-2">
              <Button variant="primary" onPress={() => setLead('quote')}>{upcoming ? 'Tell me at launch' : 'Get best price'}</Button>
              {!upcoming && <Button variant="secondary" onPress={() => setLead('test-drive')}>Book test drive</Button>}
              {WA_NUMBER && <button type="button" className="btn-wa" onClick={() => setLead('whatsapp')}>WhatsApp us</button>}
            </div>
          </div>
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

      <Reads
        className="wrap pb-6 pt-8"
        title="Good to know before you buy"
        want={{ section: 'blog', cats: car.fuels.every((f) => f === 'Electric') ? ['EV guide', 'Finance & insurance'] : ['Buying guide', 'Finance & insurance', 'Ownership'] }}
        link="/blog"
      />

      {lead && <LeadModal open onClose={() => setLead(null)} type={lead} car={car} variant={v?.name} />}
    </div>
  )
}
