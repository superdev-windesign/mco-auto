import { useEffect, useMemo, useState } from 'react'
import { seatsOf, type Variant } from '../../lib/calc'
import { Link } from 'react-router-dom'
import { brandBySlug } from '../../data/brands'
import { BODY_LABEL, type CarModel, type Fuel } from '../../data/cars'
import CarPic from '../../components/CarPic'
import { claimed } from '../../lib/specs'
import { Button, BuildingIcon, CarIcon, CheckIcon, Chip, CoinsIcon, GaugeUpIcon, LuggageIcon, MapPinIcon, MountainIcon, PeopleManWomanIcon, PersonIcon, ProgressBar, WaypointsIcon, ShieldCheckIcon, SparkleIcon, SunriseIcon, TrendUpIcon, Users3Icon, UsersIcon, BoltIcon, HomeIcon } from '@agenticuix/react'
import IconTile, { type Hue, type IconType } from '../../components/IconTile'
import { Pill, RangeBox } from '../../components/form'
import { Breadcrumb, WishButton } from '../../components/ui'
import { LeadModal } from '../../components/widgets'
import { track, useOnChange } from '../../lib/analytics'
import { lakh, priceRange } from '../../lib/format'
import { variants, useCars, useTitle } from '../../lib/hooks'
import { effScore, safetyScore, spaceScore } from '../../lib/score'

type Priority = 'safety' | 'mileage' | 'features' | 'space' | 'performance' | 'resale' | 'style'
interface Answers {
  budget: number
  people: number
  daily: number
  roads: 'city' | 'mixed' | 'highway' | 'rough'
  fuel: Fuel | 'any'
  gearbox: 'any' | 'auto' | 'manual'
  priorities: Priority[]
}

const PRIORITIES: [Priority, string, IconType, Hue][] = [
  ['safety', 'Safety', ShieldCheckIcon, 'lime'],
  ['mileage', 'Low running cost', CoinsIcon, 'yellow'],
  ['features', 'Features and tech', SparkleIcon, 'violet'],
  ['space', 'Space and comfort', LuggageIcon, 'orange'],
  ['performance', 'Performance', GaugeUpIcon, 'cyan'],
  ['resale', 'Reliability and resale', TrendUpIcon, 'lime'],
  ['style', 'Looks and road presence', CarIcon, 'pink'],
]

const RESALE_BRANDS = ['maruti-suzuki', 'toyota', 'hyundai', 'mahindra', 'honda', 'tata']
const power = (c: CarModel) => Math.max(...(c.power.match(/\d+/g) ?? ['80']).map(Number).filter((n) => n < 1200))

/** Whether one real variant meets the seats, fuel, gearbox and budget together. */
const suits = (c: CarModel, v: Variant, a: Answers, budget: number) =>
  v.price <= budget &&
  Math.max(...(v.seats ? [v.seats] : seatsOf(c))) >= Math.min(a.people, 7) &&
  (a.fuel === 'any' || v.fuel === a.fuel) &&
  (a.gearbox === 'any' || (a.gearbox === 'auto') === (v.trans !== 'Manual'))

function score(c: CarModel, a: Answers) {
  const reasons: [number, string][] = []
  const mid = (c.price[0] + Math.min(c.price[1], a.budget)) / 2
  const budgetFit = Math.max(0, 1 - Math.abs(a.budget * 0.85 - mid) / a.budget)
  reasons.push([budgetFit * 0.6, `Starts at ${lakh(c.price[0])}, so ${c.price[1] <= a.budget ? 'even the top variant fits' : 'well-equipped mid variants fit'} your ${lakh(a.budget)} budget`])
  let s = budgetFit * 1.2
  const eff = effScore(c)
  const runWeight = a.daily >= 50 ? 1.4 : a.daily >= 20 ? 0.8 : 0.4
  s += eff * runWeight
  if (runWeight >= 0.8) reasons.push([eff * runWeight, `${c.fuels.includes('Electric') ? `${c.mileage.Electric} km claimed range keeps` : 'Efficient powertrain keeps'} costs low for ${a.daily}+ km a day`])
  if (c.fuels.includes('Electric') && a.daily >= 100 && (c.mileage.Electric ?? 0) < 400) s -= 0.8
  if (a.roads === 'rough') {
    const g = Math.min(1, Math.max(0, (c.gc - 165) / 50))
    s += g * 1.2
    reasons.push([g * 1.2, `${c.gc} mm ground clearance handles broken roads`])
  }
  if (a.roads === 'highway') {
    const p = Math.min(1, power(c) / 160)
    s += p * 0.9 + (c.fuels.includes('Diesel') ? 0.3 : 0)
    reasons.push([p * 0.9, `${c.power} is relaxed for highway overtakes`])
  }
  if (a.roads === 'city') {
    const compact = c.dims[0] <= 4000 ? 1 : 0.4
    const auto = c.trans.some((t) => t !== 'Manual') ? 0.5 : 0
    s += compact * 0.7 + auto
    if (compact === 1) reasons.push([0.7, 'Under 4 metres, easy to park in the city'])
  }
  for (const p of a.priorities) {
    let v = 0
    let r = ''
    if (p === 'safety') { v = safetyScore(c); r = c.ncap ? `${c.ncap}-star crash rating, up to ${c.airbags} airbags` : `Up to ${c.airbags} airbags` }
    if (p === 'mileage') { v = eff; r = `Claimed ${c.fuels.map((f) => claimed(c, f)).join(' / ')}` }
    if (p === 'features') { v = Math.min(1, (Math.min(c.price[1], a.budget) - c.price[0]) / Math.max(1, c.price[1] - c.price[0])) * 0.6 + (c.price[1] > 12 ? 0.4 : 0.2); r = 'Feature-rich variants within your budget' }
    if (p === 'space') { v = spaceScore(c); r = `${c.dims[3]} mm wheelbase${c.boot ? `, ${c.boot} L boot` : ''}` }
    if (p === 'performance') { v = Math.min(1, power(c) / 180); r = `${c.power}, ${c.torque}` }
    if (p === 'resale') { v = (RESALE_BRANDS.includes(c.brand) ? 0.6 : 0.2) + 0.2; r = `${brandBySlug(c.brand)?.name}'s wide network and strong resale` }
    if (p === 'style') { v = (c.status === 'new' ? 0.4 : 0.1) + (c.body === 'suv' || c.body === 'coupe' ? 0.5 : c.body === 'compact-suv' ? 0.35 : 0.1); r = c.status === 'new' ? 'Freshly launched design' : `${BODY_LABEL[c.body]} stance` }
    s += v * 1.6
    reasons.push([v * 1.6, r])
  }
  return { s, reasons: reasons.sort((x, y) => y[0] - x[0]).slice(0, 3).map(([, r]) => r) }
}

const STEPS = ['Budget', 'Who rides', 'Daily running', 'Roads', 'Fuel & gearbox', 'Priorities']

/** One answer tile: icon, words, and a tick when it is chosen. */
function Opt({ on, onClick, icon, hue, children }: { on: boolean; onClick: () => void; icon: IconType; hue: Hue; children: React.ReactNode }) {
  return (
    // reuse-ok: single-choice picture tile; the DS CheckboxCard is for many choices.
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`flex min-h-16 items-center gap-3 rounded-tile border p-3 text-start font-medium transition-[border-color,background-color] duration-200 ${on ? 'border-accent-600 bg-accent-50' : 'border-line-field bg-surface hover:border-line-control'}`}
    >
      <IconTile icon={icon} hue={hue} size="sm" />
      <span className="min-w-0 flex-1">{children}</span>
      <CheckIcon className={`size-5 shrink-0 text-accent-700 transition-opacity duration-200 ${on ? 'opacity-100' : 'opacity-0'}`} aria-hidden />
    </button>
  )
}

export default function CarMatch() {
  useTitle('Car Match: find your best car in 1 minute')
  const cars = useCars()
  const [step, setStep] = useState(0)
  const [a, setA] = useState<Answers>({ budget: 12, people: 5, daily: 30, roads: 'mixed', fuel: 'any', gearbox: 'any', priorities: ['safety', 'mileage'] })
  const [lead, setLead] = useState<CarModel | null>(null)
  const done = step >= STEPS.length

  const results = useMemo(() => {
    if (!done) return []
    const pool = cars.filter((c) => {
      if (c.status === 'upcoming') return false
      return variants(c).some((v) => suits(c, v, a, a.budget * 1.03))
    })
    const scored = pool.map((c) => ({ c, ...score(c, a) })).sort((x, y) => y.s - x.s)
    const top = scored[0]?.s ?? 1
    return scored.slice(0, 5).map((r) => ({ ...r, pct: Math.round(70 + (r.s / top) * 28) }))
  }, [done, cars, a])

  useOnChange(() => {
    if (step > 0 && !done) track('quiz_step', { quiz: 'Car Match', step })
  }, [step])
  useEffect(() => {
    if (done) track('quiz_complete', { quiz: 'Car Match', results: results.length, top_car: results[0]?.c.slug, budget: a.budget })
  }, [done]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Tools'], ['Car Match']]} />
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-semibold sm:text-4xl">Car Match</h1>
        <p className="mt-2 text-fg-secondary">Six quick questions. We score every car in our catalogue against your answers and explain each pick.</p>

        {!done && (
          <div className="mt-6">
            <ProgressBar aria-label="Progress" value={((step + 1) / STEPS.length) * 100} size="sm" />
            <p className="mt-3 text-sm font-medium text-fg-secondary">Question {step + 1} of {STEPS.length}</p>
            <div className="mt-4 card p-5 sm:p-6">
              {step === 0 && (
                <div>
                  <h2 className="text-2xl font-semibold">What is your budget (ex-showroom)?</h2>
                  <div className="mb-5 mt-6">
                    <RangeBox label="Budget" min={4} max={100} step={0.5} value={a.budget} onChange={(budget) => setA({ ...a, budget })} format={(x) => `up to ${lakh(x)}`} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[6, 8, 10, 12, 15, 20, 30, 50].map((b) => (
                      <Pill key={b} on={a.budget === b} onClick={() => setA({ ...a, budget: b })}>₹{b} L</Pill>
                    ))}
                  </div>
                </div>
              )}
              {step === 1 && (
                <div>
                  <h2 className="text-2xl font-semibold">How many people usually ride?</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {([[2, 'Just me or two of us', PersonIcon, 'cyan'], [4, 'Small family of 3–4', PeopleManWomanIcon, 'pink'], [5, 'Five, often full', UsersIcon, 'violet'], [7, 'Six or seven, with a third row', Users3Icon, 'orange']] as [number, string, IconType, Hue][]).map(([n, l, icon, hue]) => (
                      <Opt key={n} icon={icon} hue={hue} on={a.people === n} onClick={() => setA({ ...a, people: n })}>{l}</Opt>
                    ))}
                  </div>
                </div>
              )}
              {step === 2 && (
                <div>
                  <h2 className="text-2xl font-semibold">How much will you drive each day?</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {([[10, 'Under 20 km', HomeIcon, 'lime'], [30, '20–50 km', MapPinIcon, 'cyan'], [70, '50–100 km', WaypointsIcon, 'yellow'], [120, 'More than 100 km', BoltIcon, 'orange']] as [number, string, IconType, Hue][]).map(([n, l, icon, hue]) => (
                      <Opt key={n} icon={icon} hue={hue} on={a.daily === n} onClick={() => setA({ ...a, daily: n })}>{l}</Opt>
                    ))}
                  </div>
                </div>
              )}
              {step === 3 && (
                <div>
                  <h2 className="text-2xl font-semibold">Where will you drive most?</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {([['city', 'City traffic', BuildingIcon, 'violet'], ['mixed', 'City and highway mix', WaypointsIcon, 'cyan'], ['highway', 'Mostly highways', SunriseIcon, 'yellow'], ['rough', 'Rough or rural roads', MountainIcon, 'orange']] as [Answers['roads'], string, IconType, Hue][]).map(([k, l, icon, hue]) => (
                      <Opt key={k} icon={icon} hue={hue} on={a.roads === k} onClick={() => setA({ ...a, roads: k })}>{l}</Opt>
                    ))}
                  </div>
                </div>
              )}
              {step === 4 && (
                <div>
                  <h2 className="text-2xl font-semibold">Any fuel or gearbox preference?</h2>
                  <p className="label mt-4">Fuel</p>
                  <div className="flex flex-wrap gap-2">
                    {(['any', 'Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'] as const).map((f) => (
                      <Pill key={f} on={a.fuel === f} onClick={() => setA({ ...a, fuel: f })}>{f === 'any' ? 'No preference' : f}</Pill>
                    ))}
                  </div>
                  <p className="label mt-4">Gearbox</p>
                  <div className="flex flex-wrap gap-2">
                    {([['any', 'No preference'], ['auto', 'Automatic only'], ['manual', 'Manual']] as const).map(([k, l]) => (
                      <Pill key={k} on={a.gearbox === k} onClick={() => setA({ ...a, gearbox: k })}>{l}</Pill>
                    ))}
                  </div>
                </div>
              )}
              {step === 5 && (
                <div>
                  <h2 className="text-2xl font-semibold">What matters most? Pick up to 3</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {PRIORITIES.map(([k, l, icon, hue]) => {
                      const on = a.priorities.includes(k)
                      return (
                        <Opt key={k} icon={icon} hue={hue} on={on} onClick={() => setA({ ...a, priorities: on ? a.priorities.filter((x) => x !== k) : [...a.priorities, k].slice(-3) })}>{l}</Opt>
                      )
                    })}
                  </div>
                </div>
              )}
              <div className="mt-6 flex justify-between gap-3">
                <Button variant="tertiary" className={step === 0 ? "invisible" : ""} isDisabled={step === 0} onPress={() => setStep(step - 1)}>Back</Button>
                <Button variant="primary" onPress={() => setStep(step + 1)}>{step === STEPS.length - 1 ? 'Show my matches' : 'Next'}</Button>
              </div>
            </div>
          </div>
        )}

        {done && (
          <div className="mt-6">
            <div className="card flex flex-wrap items-center gap-2 p-4 text-sm">
              <span className="font-semibold">Your answers:</span>
              <span className="tag">up to {lakh(a.budget)}</span>
              <span className="tag">{a.people}+ seats</span>
              <span className="tag">{a.daily} km/day</span>
              <span className="tag">{a.roads}</span>
              {a.fuel !== 'any' && <span className="tag">{a.fuel}</span>}
              {a.gearbox !== 'any' && <span className="tag">{a.gearbox === 'auto' ? 'Automatic' : 'Manual'}</span>}
              {a.priorities.map((p) => <span key={p} className="tag">{PRIORITIES.find((x) => x[0] === p)?.[1]}</span>)}
              <Button variant="secondary" size="sm" className="ml-auto" onPress={() => setStep(0)}>Edit answers</Button>
            </div>
            {results.length === 0 ? (
              <div className="card mt-4 p-6 text-center">
                <p className="text-lg font-semibold">No cars match all your must-haves</p>
                <p className="mt-1 text-fg-secondary">Try a slightly higher budget, fewer seats or "no preference" for fuel and gearbox.</p>
                <Button variant="primary" className="mt-4" onPress={() => setStep(0)}>Change answers</Button>
              </div>
            ) : (
              <>
                <h2 className="mt-6 text-2xl font-semibold">Your top {results.length} matches</h2>
                <ol className="mt-4 grid gap-4">
                  {results.map(({ c, reasons, pct }, i) => {
                    const v = variants(c).filter((x) => suits(c, x, a, a.budget)).pop()
                    return (
                      <li key={c.slug} className={`card overflow-hidden ${i === 0 ? '!border-accent-600' : ''}`}>
                        <div className="grid gap-4 p-4 sm:grid-cols-[260px_minmax(0,1fr)] sm:p-5">
                          <div className="relative">
                            <span className="absolute left-2 top-2 z-10 rounded-chip bg-navy px-2 py-0.5 text-xs font-semibold text-white">{i + 1}</span>
                            <CarPic car={c} className="aspect-[16/10] w-full" />
                          </div>
                          <div>
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <p className="text-[13px] text-fg-secondary">{brandBySlug(c.brand)?.name}</p>
                                <Link to={`/car/${c.slug}`} className="text-xl font-semibold hover:text-accent-700">{c.name}</Link>
                                <p className="text-sm text-fg-secondary tabular-nums">{priceRange(c.price)}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Chip variant="subtle" color="lime">{pct}% match</Chip>
                                <WishButton slug={c.slug} />
                              </div>
                            </div>
                            <ul className="mt-3 grid gap-1 text-sm">
                              {reasons.map((r) => <li key={r} className="flex gap-2"><CheckIcon className="mt-0.5 size-4 shrink-0 text-status-success-text" aria-hidden />{r}</li>)}
                            </ul>
                            {v && <p className="mt-2 text-sm">Suggested variant: <Link to={`/car/${c.slug}?v=${v.id}`} className="link">{v.name}</Link> at {lakh(v.price)}</p>}
                            <div className="mt-3 flex flex-wrap gap-2">
                              <Link to={`/car/${c.slug}`} className="btn-primary text-sm">View details</Link>
                              <Button variant="secondary" onPress={() => setLead(c)}>Book test drive</Button>
                            </div>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ol>
                {results.length >= 2 && (
                  <div className="card mt-6 flex flex-wrap items-center justify-between gap-3 p-5">
                    <p className="font-semibold">Compare your top {Math.min(3, results.length)} side by side</p>
                    <Link className="btn-primary" to={`/compare?v=${results.slice(0, 3).map((r) => variants(r.c)[Math.floor((variants(r.c).length - 1) / 2)].id).join(',')}`}>Compare now</Link>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
      {lead && <LeadModal open onClose={() => setLead(null)} type="test-drive" car={lead} />}
    </div>
  )
}
