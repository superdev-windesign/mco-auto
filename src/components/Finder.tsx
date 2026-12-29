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
import { BODY_LABEL, type Body, type CarModel, type FeatureKey, type Fuel } from '../data/cars'
import { track, useOnChange } from '../lib/analytics'
import { lakh } from '../lib/format'
import { useCars } from '../lib/hooks'
import { mcoScore } from '../lib/score'
import { seatLabel, seatsOf, variantsOf, type Variant } from '../lib/calc'
import { claimedFor, featureOn } from '../lib/specs'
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
  { id: 'muv', blurb: 'Seven seats for the whole family', examples: ['maruti-ertiga', 'toyota-innova-hycross', 'kia-carens-clavis'] },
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

/** true or false when we know it for this variant, 'some' when only that some variants have it, null when not confirmed. */
type Fit = boolean | 'some' | null
const equipped = (key: FeatureKey) => (c: CarModel, v: Variant): Fit => {
  const on = featureOn(c, v, key)
  return typeof on === 'string' ? 'some' : on
}
export const QUIZ_FEATURES: { id: FeatureId; label: string; icon: IconType; hue: Hue; test: (c: CarModel, v: Variant) => Fit }[] = [
  { id: 'auto', label: 'Automatic gearbox', icon: SettingsIcon, hue: 'violet', test: (_, v) => v.trans !== 'Manual' },
  { id: 'sunroof', label: 'Sunroof', icon: SunIcon, hue: 'yellow', test: equipped('sunroof') },
  { id: 'six-airbags', label: '6 or more airbags', icon: ShieldCheckIcon, hue: 'lime', test: (c) => ((c.airbagsStd ?? c.airbags) >= 6 ? true : c.airbags >= 6 ? 'some' : c.airbags ? false : null) },
  { id: 'five-star', label: '5-star safety rating', icon: ShieldStarIcon, hue: 'cyan', test: (c) => c.ncap >= 5 },
  { id: 'adas', label: 'ADAS (driver assist)', icon: SteeringWheelIcon, hue: 'orange', test: equipped('adas') },
  { id: 'cam360', label: '360° camera', icon: CameraScanIcon, hue: 'pink', test: equipped('camera_360') },
  { id: 'vent-seats', label: 'Ventilated seats', icon: WindIcon, hue: 'cyan', test: equipped('ventilated_seats') },
  { id: 'wireless', label: 'Wireless Android Auto / CarPlay', icon: SmartphoneIcon, hue: 'violet', test: equipped('wireless_aa_cp') },
  { id: 'big-boot', label: 'Big boot (400 L+)', icon: LuggageIcon, hue: 'orange', test: (c) => c.boot >= 400 },
  { id: 'high-gc', label: 'High ground clearance (200 mm+)', icon: MountainIcon, hue: 'lime', test: (c) => c.gc >= 200 },
]

export const BUDGET_MIN = 3
export const BUDGET_MAX = 50
export const EMPTY_ANSWERS: Answers = { bodies: [], fuels: [], seats: [], features: [], budget: [BUDGET_MIN, 25] }

const seatChoice = (n: number): SeatChoice => (n <= 5 ? '5' : n <= 7 ? '7' : '8')

export interface Match {
  car: CarModel
  variant: Variant // the cheapest variant with the most of what was asked for
  pct: number
  has: string[]
  missing: string[]
  some: string[]
  unsure: string[]
}

/** Cars that have at least one real variant with the chosen fuel, seats and price together, best equipped first. */
export function matchCars(cars: CarModel[], a: Answers): Match[] {
  const [lo, hi] = a.budget
  const top = hi >= BUDGET_MAX ? Infinity : hi // the top of the slider means "this much or more"
  const feats = QUIZ_FEATURES.filter((f) => a.features.includes(f.id))
  const out: Match[] = []
  for (const c of cars) {
    if (c.status === 'upcoming') continue
    if (a.bodies.length && !a.bodies.includes(c.body)) continue
    let best: { v: Variant; n: number; res: Fit[] } | null = null
    for (const v of variantsOf(c)) {
      if (v.price > top || v.price < lo) continue
      if (a.fuels.length && !a.fuels.includes(v.fuel)) continue
      if (a.seats.length && !(v.seats ? [v.seats] : seatsOf(c)).some((n) => a.seats.includes(seatChoice(n)))) continue
      const res = feats.map((f) => f.test(c, v))
      const n = res.reduce<number>((sum, r) => sum + (r === true ? 1 : r === 'some' ? 0.6 + 0.2 * (v.trim / Math.max(1, c.trims.length - 1)) : r === null ? 0.3 : 0), 0)
      if (!best || n > best.n) best = { v, n, res } // variants come cheapest first
    }
    if (!best) continue
    const names = (want: Fit) => feats.filter((_, i) => best!.res[i] === want).map((f) => f.label)
    const featPart = feats.length ? best.n / feats.length : 1
    const pct = Math.round((featPart * 0.75 + ((mcoScore(c) - 5) / 5) * 0.25) * 100)
    out.push({ car: c, variant: best.v, pct: Math.max(35, Math.min(99, pct)), has: names(true), missing: names(false), some: names('some'), unsure: names(null) })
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
  useOnChange(() => {
    if (step > 0) track('quiz_step', { quiz: 'Home finder', step })
  }, [step])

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
  const v = m.variant
  const inCompare = compare.includes(v.id)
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
              {car.price[0] === car.price[1] ? lakh(car.price[0]) : `${lakh(car.price[0])} – ${lakh(car.price[1])}`} <span className="font-normal text-fg-secondary">ex-showroom</span>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            <Spec icon={FuelIcon}>{car.fuels.join(' / ')}</Spec>
            <Spec icon={GaugeUpIcon}>{claimedFor(car, v)}</Spec>
            <Spec icon={SeatIcon}>{v.seats ? `${v.seats} seats` : seatLabel(car)}</Spec>
            <Spec icon={ShieldCheckIcon}>{car.ncap ? `${car.ncap}-star NCAP` : car.airbags ? `${car.airbags} airbags` : 'No NCAP rating'}</Spec>
          </div>
          <p className="text-sm text-fg-secondary">
            Variant to pick: <Link to={`/car/${car.slug}?v=${v.id}`} className="font-semibold text-fg transition-colors duration-200 hover:text-accent-600">{v.name}</Link>, <span className="tabular-nums">{lakh(v.price)}</span>
          </p>
          {m.has.length + m.missing.length + m.some.length + m.unsure.length > 0 && (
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
              {m.some.map((h) => (
                <span key={h} className="inline-flex items-center rounded-chip bg-status-warning px-1.5 py-0.5 text-xs font-medium text-status-warning-text">
                  {h}: on some variants
                </span>
              ))}
              {m.unsure.map((h) => (
                <span key={h} className="inline-flex items-center rounded-chip bg-sunken px-1.5 py-0.5 text-xs text-fg-secondary">
                  {h}: not confirmed
                </span>
              ))}
            </div>
          )}
          <div className="mt-auto flex gap-2 pt-1">
            <Link to={`/car/${car.slug}?v=${v.id}`} className="btn-primary !min-h-9 flex-1 text-sm">
              View car
            </Link>
            <Button variant={inCompare ? 'secondary' : 'tertiary'} size="sm" leadingIcon={GitCompareIcon} onPress={() => toggleCompare(v.id)}>
              {inCompare ? 'Added' : 'Compare'}
            </Button>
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
  const [open, setOpen] = useState(() => typeof window === 'undefined' || window.matchMedia('(min-width: 768px)').matches)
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
  const cars = useCars()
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
        const found = matchCars(cars, draft)
        track('quiz_complete', { quiz: 'Home finder', results: found.length, top_car: found[0]?.car.slug, budget: draft.budget[1] })
        requestAnimationFrame(() => document.getElementById('finder-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
      }}
    />
  )
}
