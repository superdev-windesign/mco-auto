import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Button,
  Card,
  CheckboxCard,
  CheckIcon,
  ProgressBar,
  RangeSlider,
  CarIcon,
  FuelIcon,
  SeatIcon,
  RupeeIcon,
  ShieldCheckIcon,
  SlidersIcon,
  LeafIcon,
  BatteryChargingIcon,
  BoltIcon,
  CameraScanIcon,
  CloseIcon,
  DropletIcon,
  GaugeUpIcon,
  GitCompareIcon,
  LuggageIcon,
  MountainIcon,
  PeopleManWomanIcon,
  SettingsIcon,
  ShieldStarIcon,
  SmartphoneIcon,
  SteeringWheelIcon,
  SunIcon,
  Users3Icon,
  UsersIcon,
  WindIcon,
} from '@agenticuix/react'
import { Checkbox as AriaCheckbox, CheckboxGroup } from 'react-aria-components'
import { BRANDS } from '../data/brands'
import { BODY_LABEL, type Body, type CarModel, type Fuel } from '../data/cars'
import { lakh } from '../lib/format'
import { useCars, variants } from '../lib/hooks'
import { mcoScore } from '../lib/score'
import { hasFeatureByName } from '../lib/specs'
import { toggleCompare, useDB } from '../lib/store'
import { Pill } from './form'
import CarPic, { heroImage } from './CarPic'
import IconTile, { type Hue, type IconType } from './IconTile'

/* ───────────────────────── Answers model ───────────────────────── */

export type SeatChoice = '5' | '7' | '8'
export interface Answers {
  bodies: Body[]
  fuels: Fuel[]
  seats: SeatChoice[]
  features: FeatureId[]
  budget: [number, number]
}

const QUIZ_BODIES: { id: Body; blurb: string; examples: string[] }[] = [
  { id: 'hatchback', blurb: 'Small, easy to park, cheapest to run', examples: ['maruti-swift', 'hyundai-i20', 'tata-altroz'] },
  { id: 'sedan', blurb: 'Separate boot, smooth on highways', examples: ['honda-city', 'maruti-dzire', 'hyundai-verna'] },
  { id: 'compact-suv', blurb: 'SUV look under 4 metres, city friendly', examples: ['tata-nexon', 'maruti-brezza', 'hyundai-venue'] },
  { id: 'suv', blurb: 'More space, height and road presence', examples: ['hyundai-creta', 'mahindra-scorpio-n', 'tata-harrier'] },
  { id: 'muv', blurb: 'Seven seats for the whole family', examples: ['maruti-ertiga', 'toyota-innova-hycross', 'kia-carens'] },
]

const QUIZ_FUELS: { id: Fuel; blurb: string; icon: IconType; hue: Hue }[] = [
  { id: 'Petrol', blurb: 'Smooth, low upfront cost', icon: FuelIcon, hue: 'orange' },
  { id: 'Diesel', blurb: 'Best for long highway runs', icon: DropletIcon, hue: 'yellow' },
  { id: 'CNG', blurb: 'Lowest running cost per km', icon: LeafIcon, hue: 'lime' },
  { id: 'Electric', blurb: 'Charge at home, tiny fuel bill', icon: BatteryChargingIcon, hue: 'cyan' },
  { id: 'Hybrid', blurb: 'Petrol + battery, top mileage', icon: BoltIcon, hue: 'violet' },
]

const QUIZ_SEATS: { id: SeatChoice; label: string; blurb: string; icon: IconType; hue: Hue }[] = [
  { id: '5', label: '4–5 seats', blurb: 'Couple or small family', icon: PeopleManWomanIcon, hue: 'cyan' },
  { id: '7', label: '6–7 seats', blurb: 'Joint family, weekend trips', icon: UsersIcon, hue: 'violet' },
  { id: '8', label: '8 seats', blurb: 'Big family or taxi use', icon: Users3Icon, hue: 'orange' },
]

export type FeatureId = 'auto' | 'sunroof' | 'six-airbags' | 'five-star' | 'adas' | 'cam360' | 'vent-seats' | 'wireless' | 'big-boot' | 'high-gc'
export const QUIZ_FEATURES: { id: FeatureId; label: string; icon: IconType; hue: Hue; test: (c: CarModel) => boolean }[] = [
  { id: 'auto', label: 'Automatic gearbox', icon: SettingsIcon, hue: 'violet', test: (c) => c.trans.some((t) => t !== 'Manual') },
  { id: 'sunroof', label: 'Sunroof', icon: SunIcon, hue: 'yellow', test: (c) => hasFeatureByName(c, 'Electric sunroof') },
  { id: 'six-airbags', label: '6 or more airbags', icon: ShieldCheckIcon, hue: 'lime', test: (c) => c.airbags >= 6 },
  { id: 'five-star', label: '5-star safety rating', icon: ShieldStarIcon, hue: 'cyan', test: (c) => c.ncap >= 5 },
  { id: 'adas', label: 'ADAS (driver assist)', icon: SteeringWheelIcon, hue: 'orange', test: (c) => hasFeatureByName(c, 'Level-2 ADAS') },
  { id: 'cam360', label: '360° camera', icon: CameraScanIcon, hue: 'pink', test: (c) => hasFeatureByName(c, '360-degree camera') },
  { id: 'vent-seats', label: 'Ventilated seats', icon: WindIcon, hue: 'cyan', test: (c) => hasFeatureByName(c, 'Ventilated front seats') },
  { id: 'wireless', label: 'Wireless Android Auto / CarPlay', icon: SmartphoneIcon, hue: 'violet', test: (c) => hasFeatureByName(c, 'Wireless Android Auto & Apple CarPlay') },
  { id: 'big-boot', label: 'Big boot (400 L+)', icon: LuggageIcon, hue: 'orange', test: (c) => c.boot >= 400 },
  { id: 'high-gc', label: 'High ground clearance (200 mm+)', icon: MountainIcon, hue: 'lime', test: (c) => c.gc >= 200 },
]

export const BUDGET_MIN = 3
export const BUDGET_MAX = 50
export const EMPTY_ANSWERS: Answers = { bodies: [], fuels: [], seats: [], features: [], budget: [BUDGET_MIN, 25] }

function seatOk(c: CarModel, s: SeatChoice[]) {
  if (!s.length) return true
  return s.some((x) => (x === '5' ? c.seats <= 5 : x === '7' ? c.seats === 6 || c.seats === 7 : c.seats >= 8))
}

export interface Match {
  car: CarModel
  pct: number
  has: string[]
  missing: string[]
}

export function matchCars(cars: CarModel[], a: Answers): Match[] {
  const [lo, hi] = a.budget
  const out: Match[] = []
  for (const c of cars) {
    if (c.status === 'upcoming') continue
    if ((hi < BUDGET_MAX && c.price[0] > hi) || c.price[1] < lo) continue // the top of the slider means "this much or more"
    if (a.bodies.length && !a.bodies.includes(c.body)) continue
    if (a.fuels.length && !c.fuels.some((f) => a.fuels.includes(f))) continue
    if (!seatOk(c, a.seats)) continue
    const feats = QUIZ_FEATURES.filter((f) => a.features.includes(f.id))
    const has = feats.filter((f) => f.test(c)).map((f) => f.label)
    const missing = feats.filter((f) => !f.test(c)).map((f) => f.label)
    const featPart = feats.length ? has.length / feats.length : 1
    // Price fit: cars whose starting price sits inside the budget score higher.
    const priceFit = c.price[0] >= lo ? 1 : 0.85
    const pct = Math.round((featPart * 0.7 + (mcoScore(c) - 5) / 5 * 0.2 + priceFit * 0.1) * 100)
    out.push({ car: c, pct: Math.max(35, Math.min(99, pct)), has, missing })
  }
  return out.sort((x, y) => y.pct - x.pct || mcoScore(y.car) - mcoScore(x.car))
}

/* ───────────────────────── Small parts ───────────────────────── */

function BodyPicture({ body }: { body: (typeof QUIZ_BODIES)[number] }) {
  const cars = useCars()
  const slug = body.examples.find((s) => heroImage(s))
  const car = slug ? cars.find((c) => c.slug === slug) : undefined
  return car ? <CarPic car={car} className="aspect-[16/10] w-full" /> : <div className="well aspect-[16/10] w-full rounded-tile" />
}

function exampleNames(cars: CarModel[], slugs: string[]) {
  return slugs
    .map((s) => cars.find((c) => c.slug === s))
    .filter(Boolean)
    .map((c) => c!.name)
    .join(', ')
}

function StepTitle({ n, total, title, hint }: { n: number; total: number; title: string; hint: string }) {
  return (
    <div className="mb-5">
      <p className="text-sm font-medium text-accent-700">
        Question {n} of {total}
      </p>
      <h2 className="mt-1 text-xl font-semibold text-fg sm:text-2xl">{title}</h2>
      <p className="mt-1 text-sm text-fg-secondary">{hint}</p>
    </div>
  )
}

/* ───────────────────────── The quiz ───────────────────────── */

const STEPS = ['Body type', 'Fuel', 'Seats', 'Features', 'Budget'] as const

export function Quiz({ a, onChange, onDone }: { a: Answers; onChange: (a: Answers) => void; onDone: () => void }) {
  const cars = useCars()
  const [step, setStep] = useState(0)
  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => onChange({ ...a, [k]: v })
  const live = useMemo(() => matchCars(cars, a).length, [cars, a])
  const last = step === STEPS.length - 1

  let body: ReactNode
  if (step === 0)
    body = (
      <>
        <StepTitle n={1} total={5} title="Which kind of car do you want?" hint="Pick one or more. Not sure? Skip, we'll show all types." />
        <CheckboxGroup aria-label="Body type" value={a.bodies} onChange={(v) => set('bodies', v as Body[])} className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {QUIZ_BODIES.map((b) => (
            // reuse-ok: picture tile; the DS CheckboxCard is a one-line row with no image slot.
            <AriaCheckbox
              key={b.id}
              value={b.id}
              className={({ isSelected, isHovered, isFocusVisible }) =>
                `group relative flex cursor-pointer flex-col max-md:last:col-span-2 md:last:col-span-1 rounded-surface border bg-surface p-1.5 transition-[border-color,background-color,box-shadow,scale] duration-200 ease-out data-[pressed]:scale-[0.99] ${isSelected ? 'border-accent-600 shadow-[0_0_0_3px_color-mix(in_oklch,var(--color-accent-600)_16%,transparent)]' : isHovered ? 'border-line-field-hover' : 'border-line-field'} ${isFocusVisible ? 'outline-2 outline-offset-2 outline-accent-600' : ''}`
              }
            >
              {({ isSelected }) => (
                <>
                  <BodyPicture body={b} />
                  <span className="px-2 pb-2 pt-2">
                    <span className="block font-semibold text-fg">{BODY_LABEL[b.id]}</span>
                    <span className="mt-0.5 block text-sm text-fg-secondary">{b.blurb}</span>
                    <span className="mt-1 block text-xs text-fg-secondary">e.g. {exampleNames(cars, b.examples)}</span>
                  </span>
                  <span className={`absolute right-3 top-3 grid size-6 place-items-center rounded-[7px] border transition-colors duration-200 ${isSelected ? 'border-accent-600 bg-accent-600 text-white' : 'border-line-control bg-surface text-transparent'}`} aria-hidden>
                    <CheckIcon className="size-4" />
                  </span>
                </>
              )}
            </AriaCheckbox>
          ))}
        </CheckboxGroup>
      </>
    )
  else if (step === 1)
    body = (
      <>
        <StepTitle n={2} total={5} title="Which fuel suits you?" hint="Select all you are open to." />
        <CheckboxGroup aria-label="Fuel" value={a.fuels} onChange={(v) => set('fuels', v as Fuel[])} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {QUIZ_FUELS.map((f) => (
            <CheckboxCard
              key={f.id}
              value={f.id}
              title={
                <span className="flex items-center gap-2.5 font-semibold text-fg">
                  <IconTile icon={f.icon} hue={f.hue} size="sm" />
                  {f.id}
                </span>
              }
              description={f.blurb}
            />
          ))}
        </CheckboxGroup>
      </>
    )
  else if (step === 2)
    body = (
      <>
        <StepTitle n={3} total={5} title="How many seats do you need?" hint="Select one or more." />
        <CheckboxGroup aria-label="Seats" value={a.seats} onChange={(v) => set('seats', v as SeatChoice[])} className="grid gap-3 sm:grid-cols-3">
          {QUIZ_SEATS.map((s) => (
            <CheckboxCard
              key={s.id}
              value={s.id}
              title={
                <span className="flex items-center gap-2.5 font-semibold text-fg">
                  <IconTile icon={s.icon} hue={s.hue} size="sm" />
                  {s.label}
                </span>
              }
              description={s.blurb}
            />
          ))}
        </CheckboxGroup>
      </>
    )
  else if (step === 3)
    body = (
      <>
        <StepTitle n={4} total={5} title="Which features matter to you?" hint="We rank cars higher when they have these. Pick as many as you like." />
        <CheckboxGroup aria-label="Features" value={a.features} onChange={(v) => set('features', v as FeatureId[])} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {QUIZ_FEATURES.map((f) => (
            <CheckboxCard
              key={f.id}
              value={f.id}
              title={
                <span className="flex min-w-0 items-center gap-3 font-medium text-fg">
                  <IconTile icon={f.icon} hue={f.hue} size="sm" />
                  <span className="min-w-0">{f.label}</span>
                </span>
              }
            />
          ))}
        </CheckboxGroup>
      </>
    )
  else
    body = (
      <>
        <StepTitle n={5} total={5} title="What is your budget?" hint="Ex-showroom price range in lakh. Drag both ends." />
        <div className="rounded-tile bg-sunken px-5 pb-6 pt-10 sm:px-8">
          <RangeSlider
            aria-label="Budget in lakh"
            thumbLabels={['Minimum budget', 'Maximum budget']}
            minValue={BUDGET_MIN}
            maxValue={BUDGET_MAX}
            step={1}
            value={a.budget}
            onChange={(v) => set('budget', [v[0], v[1]] as [number, number])}
            formatValue={(v) => (v >= BUDGET_MAX ? `₹${BUDGET_MAX} L+` : `₹${v} L`)}
          />
          <div className="mt-6 flex flex-wrap gap-2">
            {(
              [
                ['Under ₹8 L', [3, 8]],
                ['₹8–12 L', [8, 12]],
                ['₹12–20 L', [12, 20]],
                ['₹20–35 L', [20, 35]],
                ['₹35 L+', [35, BUDGET_MAX]],
              ] as [string, [number, number]][]
            ).map(([l, r]) => (
              <Pill key={l} on={a.budget[0] === r[0] && a.budget[1] === r[1]} onClick={() => set('budget', r)}>
                {l}
              </Pill>
            ))}
          </div>
        </div>
      </>
    )

  return (
    <Card variant="framed" className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-4">
        <div className="-mx-1 flex min-w-0 items-center gap-1 overflow-x-auto px-1">
          {STEPS.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(i)}
              className={`shrink-0 whitespace-nowrap rounded-control-sm px-2 py-1 text-xs font-medium transition-colors duration-200 ${i === step ? 'bg-accent-50 text-accent-700' : i < step ? 'text-fg-secondary hover:text-fg' : 'text-fg-tertiary hover:text-fg-secondary'}`}
              aria-current={i === step ? 'step' : undefined}
            >
              {s}
            </button>
          ))}
        </div>
        <span className="shrink-0 text-sm text-fg-secondary">
          <span className="font-semibold text-fg tabular-nums">{live}</span> cars match so far
        </span>
      </div>
      <div className="px-5 pb-2">
        <ProgressBar aria-label="Quiz progress" value={((step + 1) / STEPS.length) * 100} size="sm" />
      </div>
      <div className="rounded-[calc(var(--radius-surface)-5px)] bg-sunken/0 p-5 pt-4">
        <div key={step} className="rise">
          {body}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <Button variant="tertiary" className={step === 0 ? 'invisible' : ''} isDisabled={step === 0} onPress={() => setStep((s) => Math.max(0, s - 1))}>
            Back
          </Button>
          <div className="flex gap-2">
            {!last && (
              <Button variant="secondary" onPress={() => setStep((s) => s + 1)}>
                Skip
              </Button>
            )}
            <Button variant="primary" onPress={() => (last ? onDone() : setStep((s) => s + 1))}>
              {last ? `Show my ${live} cars` : 'Next'}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}

/* ───────────────────────── Results with editable filters ───────────────────────── */

function FilterRow({ label, icon: Icon, children }: { label: string; icon: typeof CarIcon; children: ReactNode }) {
  return (
    <div className="grid gap-2 border-b border-line py-3 last:border-b-0 md:grid-cols-[150px_1fr] md:items-center">
      <p className="flex items-center gap-2 text-sm font-medium text-fg-secondary">
        <Icon className="size-4" aria-hidden />
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  )
}

function toggle<T>(list: T[], v: T) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v]
}

export function Filters({ a, onChange }: { a: Answers; onChange: (a: Answers) => void }) {
  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => onChange({ ...a, [k]: v })
  return (
    <div>
      <FilterRow label="Body type" icon={CarIcon}>
        {QUIZ_BODIES.map((b) => (
          <Pill key={b.id} on={a.bodies.includes(b.id)} onClick={() => set('bodies', toggle(a.bodies, b.id))}>
            {BODY_LABEL[b.id]}
          </Pill>
        ))}
      </FilterRow>
      <FilterRow label="Fuel" icon={FuelIcon}>
        {QUIZ_FUELS.map((f) => (
          <Pill key={f.id} on={a.fuels.includes(f.id)} onClick={() => set('fuels', toggle(a.fuels, f.id))}>
            {f.id === 'Electric' ? 'EV' : f.id}
          </Pill>
        ))}
      </FilterRow>
      <FilterRow label="Seats" icon={SeatIcon}>
        {QUIZ_SEATS.map((s) => (
          <Pill key={s.id} on={a.seats.includes(s.id)} onClick={() => set('seats', toggle(a.seats, s.id))}>
            {s.label}
          </Pill>
        ))}
      </FilterRow>
      <FilterRow label="Must-haves" icon={ShieldCheckIcon}>
        {QUIZ_FEATURES.map((f) => (
          <Pill key={f.id} on={a.features.includes(f.id)} onClick={() => set('features', toggle(a.features, f.id))}>
            {f.label}
          </Pill>
        ))}
      </FilterRow>
      <FilterRow label="Budget" icon={RupeeIcon}>
        <div className="w-full max-w-[520px] px-2 pt-8">
          <RangeSlider
            aria-label="Budget in lakh"
            thumbLabels={['Minimum budget', 'Maximum budget']}
            minValue={BUDGET_MIN}
            maxValue={BUDGET_MAX}
            step={1}
            value={a.budget}
            onChange={(v) => set('budget', [v[0], v[1]] as [number, number])}
            formatValue={(v) => (v >= BUDGET_MAX ? `₹${BUDGET_MAX} L+` : `₹${v} L`)}
          />
        </div>
      </FilterRow>
    </div>
  )
}

function Spec({ icon: Icon, children }: { icon: typeof CarIcon; children: ReactNode }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5 text-sm text-fg-secondary">
      <Icon className="size-4 shrink-0 text-fg-tertiary" aria-hidden />
      <span className="truncate">{children}</span>
    </span>
  )
}

export function ResultCard({ m, rank }: { m: Match; rank: number }) {
  const { car } = m
  const brand = BRANDS.find((b) => b.slug === car.brand)?.name ?? ''
  const compare = useDB((d) => d.compare)
  const v0 = variants(car)[0]
  const inCompare = v0 ? compare.includes(v0.id) : false
  const fuel = car.fuels.includes('Electric') ? 'Electric' : car.fuels[0]
  const mil = car.mileage[fuel]
  return (
    <Card variant="framed" as="article" className="rise flex flex-col" style={{ animationDelay: `${Math.min(rank, 8) * 40}ms` }}>
      <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-3">
        <span className="rounded-chip bg-accent-600 px-2 py-0.5 text-xs font-semibold text-white tabular-nums">{m.pct}% match</span>
        <span className="text-xs font-medium text-fg-secondary tabular-nums">Cosmo score {mcoScore(car).toFixed(1)}</span>
      </div>
      <div className="flex flex-1 flex-col rounded-[calc(var(--radius-surface)-5px)] bg-sunken p-1">
        <Link to={`/car/${car.slug}`} className="block">
          <CarPic car={car} className="aspect-[16/10] w-full" />
        </Link>
        <div className="flex flex-1 flex-col gap-3 rounded-[calc(var(--radius-surface)-9px)] bg-surface p-4">
          <div className="min-w-0">
            <p className="truncate text-[13px] text-fg-secondary">{brand}</p>
            <Link to={`/car/${car.slug}`} className="block truncate text-lg font-semibold text-fg transition-colors duration-200 hover:text-accent-600" title={`${brand} ${car.name}`}>
              {car.name}
            </Link>
            <p className="text-sm font-medium text-fg tabular-nums">
              {lakh(car.price[0])} – {lakh(car.price[1])} <span className="font-normal text-fg-secondary">ex-showroom</span>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            <Spec icon={FuelIcon}>{car.fuels.join(' / ')}</Spec>
            <Spec icon={GaugeUpIcon}>{mil ? `${mil} ${fuel === 'Electric' ? 'km range' : fuel === 'CNG' ? 'km/kg' : 'kmpl'}` : '—'}</Spec>
            <Spec icon={SeatIcon}>{car.seats} seats</Spec>
            <Spec icon={ShieldCheckIcon}>{car.ncap ? `${car.ncap}-star NCAP` : `${car.airbags} airbags`}</Spec>
          </div>
          {(m.has.length > 0 || m.missing.length > 0) && (
            <div className="flex flex-wrap gap-1">
              {m.has.map((h) => (
                <span key={h} className="inline-flex items-center gap-1 rounded-chip bg-status-success px-1.5 py-0.5 text-xs font-medium text-status-success-text">
                  <CheckIcon className="size-3.5" aria-hidden />
                  {h}
                </span>
              ))}
              {m.missing.map((h) => (
                <span key={h} className="inline-flex items-center gap-1 rounded-chip bg-sunken px-1.5 py-0.5 text-xs text-fg-secondary">
                  <CloseIcon className="size-3" aria-hidden />
                  No {h.replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase())}
                </span>
              ))}
            </div>
          )}
          <div className="mt-auto flex gap-2 pt-1">
            <Link to={`/car/${car.slug}`} className="btn-primary !min-h-9 flex-1 text-sm">
              View car
            </Link>
            {v0 && (
              <Button variant={inCompare ? 'secondary' : 'tertiary'} size="sm" leadingIcon={GitCompareIcon} onPress={() => toggleCompare(v0.id)}>
                {inCompare ? 'Added' : 'Compare'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}

export function Results({ a, onChange, onRestart }: { a: Answers; onChange: (a: Answers) => void; onRestart: () => void }) {
  const cars = useCars()
  const list = useMemo(() => matchCars(cars, a), [cars, a])
  const [showAll, setShowAll] = useState(false)
  // On phones the filters start folded, so the matching cars are visible straight away.
  const [open, setOpen] = useState(() => window.matchMedia('(min-width: 768px)').matches)
  const chosen = [
    ...a.bodies.map((b) => BODY_LABEL[b]),
    ...a.fuels.map((f) => (f === 'Electric' ? 'EV' : f)),
    ...QUIZ_SEATS.filter((s) => a.seats.includes(s.id)).map((s) => s.label),
    ...QUIZ_FEATURES.filter((f) => a.features.includes(f.id)).map((f) => f.label),
    `₹${a.budget[0]}–${a.budget[1] >= BUDGET_MAX ? `${BUDGET_MAX}+` : a.budget[1]} lakh`,
  ]
  const shown = showAll ? list : list.slice(0, 9)
  return (
    <div className="grid gap-6">
      <Card variant="framed">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-2 pt-4">
          <div>
            <p className="flex items-center gap-2 font-semibold text-fg">
              <SlidersIcon className="size-4 text-accent-600" aria-hidden /> Your choices
            </p>
            <p className="text-sm text-fg-secondary">Change anything here. Results update instantly.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" aria-expanded={open} onPress={() => setOpen((o) => !o)}>
              {open ? 'Hide filters' : 'Edit filters'}
            </Button>
            <Button variant="secondary" size="sm" onPress={onRestart}>
              Restart quiz
            </Button>
          </div>
        </div>
        <div className="rounded-[calc(var(--radius-surface)-5px)] bg-surface px-5 pb-2">
          {open ? (
            <Filters a={a} onChange={onChange} />
          ) : (
            <p className="py-3 text-sm font-medium text-fg">{chosen.join(', ')}</p>
          )}
        </div>
      </Card>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h3 className="text-2xl font-semibold text-fg">
          {list.length ? (
            <>
              <span className="tabular-nums">{list.length}</span> cars fit you
            </>
          ) : (
            'No car fits all of that'
          )}
        </h3>
        {list.length > 1 && <p className="text-sm text-fg-secondary">Best match first. Add 2–4 to compare side by side.</p>}
      </div>
      {list.length === 0 ? (
        <Card variant="sunken" className="p-6 text-fg-secondary">
          Try a wider budget, another fuel or fewer must-haves. Each chip above can be switched off.
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((m, i) => (
            <ResultCard key={m.car.slug} m={m} rank={i} />
          ))}
        </div>
      )}
      {list.length > 9 && (
        <div className="text-center">
          <Button variant="secondary" onPress={() => setShowAll((s) => !s)}>
            {showAll ? 'Show fewer' : `Show all ${list.length} cars`}
          </Button>
        </div>
      )}
    </div>
  )
}

/** The whole finder: quiz first, then results with editable filters. The hero shares the draft answers. */
export default function Finder({ draft, onDraft }: { draft: Answers; onDraft: (a: Answers) => void }) {
  const [done, setDone] = useState(false)
  const [quizKey, setQuizKey] = useState(0)
  return done ? (
    <div id="finder-results" className="scroll-mt-24">
      <Results a={draft} onChange={onDraft} onRestart={() => (setDone(false), onDraft(EMPTY_ANSWERS), setQuizKey((k) => k + 1))} />
    </div>
  ) : (
    <Quiz
      key={quizKey}
      a={draft}
      onChange={onDraft}
      onDone={() => {
        setDone(true)
        requestAnimationFrame(() => document.getElementById('finder-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
      }}
    />
  )
}
