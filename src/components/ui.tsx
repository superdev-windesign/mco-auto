import { useState, type MouseEvent, type ReactNode } from 'react'
import { seatLabel } from '../lib/calc'
import { Link, useNavigate } from 'react-router-dom'
import {
  Accordion,
  AccordionItem,
  ArrowRightIcon,
  Breadcrumb as DsBreadcrumb,
  BreadcrumbItem,
  CheckIcon,
  Chip,
  CloseIcon,
  Dialog,
  FuelIcon,
  GaugeUpIcon,
  HeartIcon,
  Modal as DsModal,
  SeatIcon,
  ShieldCheckIcon,
} from '@agenticuix/react'
import { brandBySlug } from '../data/brands'
import { BODY_LABEL, FUEL_UNIT, type CarModel } from '../data/cars'
import { STATES } from '../data/states'
import { jsonForScript, lakh } from '../lib/format'
import { track } from '../lib/analytics'
import { setStateCode, toggleWish, useDB, useUser } from '../lib/store'
import { NO_LOGO } from './BrandMark'
import CarPic from './CarPic'
import { SelectBox } from './form'
import type { IconType } from './IconTile'

/** The maker's own logo on a white tile. */
export function BrandLogo({ slug, size = 44, className = '' }: { slug: string; size?: number; className?: string }) {
  const b = brandBySlug(slug)
  if (!b) return null
  return (
    <span className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-[28%] border border-line bg-surface ${className}`} style={{ width: size, height: size }}>
      {NO_LOGO.has(slug)
        ? <span className="font-semibold tracking-tight text-fg" style={{ fontSize: size * 0.3 }} aria-hidden>{b.name}</span>
        : <img src={`/brands/${b.slug}.webp`} alt={`${b.name} logo`} loading="lazy" className="h-[70%] w-[78%] object-contain" />}
    </span>
  )
}

export { BrandMark } from './BrandMark'

export function SectionHead({ title, sub, link, linkText = 'View all', action }: { title: string; sub?: string; link?: string; linkText?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-3">
      <div className="min-w-0 flex-1">
        <h2 className="h-sec">{title}</h2>
        {sub && <p className="mt-1.5 max-w-2xl text-balance text-fg-secondary">{sub}</p>}
      </div>
      {action}
      {link && (
        <Link to={link} className="btn-ghost !min-h-9 whitespace-nowrap !px-3 text-sm">
          <span className="max-sm:hidden">{linkText}</span>
          <span className="sm:hidden">View all</span>
          <ArrowRightIcon className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  )
}

/** White card holding one data table. Scrolls sideways inside itself on small screens. */
export function TableCard({ children, className = '', minWidth }: { children: ReactNode; className?: string; minWidth?: number }) {
  return (
    <div className={`card overflow-hidden ${className}`}>
      {/* Focusable, so the keyboard can scroll a wide table too. */}
      <div className="relative overflow-x-auto" tabIndex={0} role="group" aria-label="Table">
        <table className="bui-table" style={minWidth ? { minWidth } : undefined}>
          {children}
        </table>
      </div>
    </div>
  )
}

export function StatusBadge({ car }: { car: CarModel }) {
  if (car.status === 'new') return <span className="rounded-chip bg-accent-600 px-2 py-0.5 text-xs font-semibold text-white">New</span>
  if (car.status === 'upcoming') return <span className="rounded-chip bg-navy px-2 py-0.5 text-xs font-semibold text-white">Upcoming</span>
  return null
}

export function WishButton({ slug, className = '' }: { slug: string; className?: string }) {
  const user = useUser()
  const on = !!user?.wishlist.includes(slug)
  const [hint, setHint] = useState(false)
  return (
    <span className="relative">
      {/* reuse-ok: a filled / outlined heart toggle inside a card link; IconButton has no filled state. */}
      <button
        type="button"
        aria-pressed={on}
        aria-label={on ? 'Remove from shortlist' : 'Add to shortlist'}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          if (!user) {
            track('sign_in_prompt', { reason: 'shortlist' })
            setHint(true)
            setTimeout(() => setHint(false), 2200)
            return
          }
          toggleWish(slug)
        }}
        className={`grid size-9 place-items-center rounded-control-sm border bg-surface transition-[color,border-color,scale] duration-200 active:scale-95 ${on ? 'border-status-danger-solid text-status-danger-solid' : 'border-line-field text-fg-secondary hover:text-status-danger-solid'} ${className}`}
      >
        <HeartIcon className={`size-5 ${on ? 'fill-current' : ''}`} aria-hidden />
      </button>
      {hint && (
        <span className="absolute right-0 top-11 z-20 w-44 rounded-tile bg-navy p-2.5 text-xs text-white shadow-lg">
          <Link to="/login" className="underline">Sign in</Link> to shortlist cars and get price alerts.
        </span>
      )}
    </span>
  )
}

function Fact({ icon: Icon, children, title }: { icon: IconType; children: ReactNode; title?: string }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5 text-[13px] text-fg-secondary" title={title}>
      <Icon className="size-4 shrink-0 text-fg-tertiary" aria-hidden />
      <span className="truncate">{children}</span>
    </span>
  )
}

/** Crash rating as a chip that reads on any card: green for tested cars, grey when we found no rating. */
export function NcapChip({ car }: { car: CarModel }) {
  return car.ncap ? (
    <Chip variant="compact" color="lime" className="whitespace-nowrap">{car.ncap}-star NCAP</Chip>
  ) : (
    <Chip variant="compact" color="gray" className="whitespace-nowrap">No NCAP rating</Chip>
  )
}

const GEAR: Record<string, string> = { Manual: 'Manual', Automatic: 'Auto' }

/** Every line is one line long, so cards in a row are always the same height. */
export function CarCard({ car }: { car: CarModel }) {
  const b = brandBySlug(car.brand)
  const f = car.fuels[0]
  const mil = car.mileage[f]
  const upcoming = car.status === 'upcoming'
  const gears = car.trans.map((t) => GEAR[t] ?? t).join(', ')
  return (
    <Link to={`/car/${car.slug}`} className="card-link group relative flex h-full flex-col">
      <div className="relative p-1.5">
        <div className="absolute left-3.5 top-3.5 z-10"><StatusBadge car={car} /></div>
        <div className="absolute right-3.5 top-3.5 z-10"><WishButton slug={car.slug} /></div>
        <CarPic car={car} className="aspect-[16/10] w-full" />
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-2">
        <p className="truncate text-[13px] text-fg-secondary">{b?.name}</p>
        <h3 className="truncate text-lg font-semibold leading-snug transition-colors duration-200 group-hover:text-accent-700" title={car.name}>{car.name}</h3>
        <p className="mt-1.5 text-xl font-semibold tabular-nums">
          {lakh(car.price[0])} <span className="text-sm font-normal text-fg-secondary">{upcoming ? 'expected' : 'onwards'}</span>
        </p>
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-line pt-3">
          <Fact icon={FuelIcon} title={car.fuels.join(', ')}>{car.fuels.join(', ')}</Fact>
          <Fact icon={GaugeUpIcon}>{upcoming ? gears : mil ? `${mil} ${FUEL_UNIT[f]}` : gears}</Fact>
          <Fact icon={SeatIcon}>{seatLabel(car)}</Fact>
          <Fact icon={ShieldCheckIcon}>{car.airbags ? `${car.airbags} airbags` : 'Airbags TBA'}</Fact>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          {upcoming ? <Chip variant="compact" color="blue" className="whitespace-nowrap">Expected {car.expected}</Chip> : <NcapChip car={car} />}
          <span className="truncate text-xs text-fg-secondary">{BODY_LABEL[car.body]}</span>
        </div>
      </div>
    </Link>
  )
}

export function StateSelect({ className = '', id = 'state', label }: { className?: string; id?: string; label?: string }) {
  const code = useDB((d) => d.stateCode)
  return (
    <SelectBox id={id} label={label} className={className} value={code} onChange={(e) => setStateCode(e.target.value)} aria-label="State for on-road price">
      {STATES.map((s) => (
        <option key={s.code} value={s.code}>
          {s.name}
        </option>
      ))}
    </SelectBox>
  )
}

export function Breadcrumb({ items }: { items: [string, string?][] }) {
  const nav = useNavigate()
  // The DS draws plain links. A normal click stays inside the app; ctrl-click still opens a new tab.
  const stay = (e: MouseEvent) => {
    const href = (e.target as Element).closest('a')?.getAttribute('href')
    if (!href || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    nav(href)
  }
  return (
    <div onClick={stay}>
      <DsBreadcrumb className="-ml-1 mb-4">
        {items.map(([label, to], i) => (
          <BreadcrumbItem key={i} href={to} current={i === items.length - 1}>
            {label}
          </BreadcrumbItem>
        ))}
      </DsBreadcrumb>
    </div>
  )
}

export function Modal({ open, onClose, title, children, size = 'md' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  return (
    <DsModal isOpen={open} onOpenChange={(o) => !o && onClose()} size={size} isDismissable>
      <Dialog title={title}>{children}</Dialog>
    </DsModal>
  )
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card grid place-items-center gap-2 p-10 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {children && <div className="text-fg-secondary">{children}</div>}
    </div>
  )
}

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="card overflow-hidden px-5">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonForScript({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) }}
      />
      <Accordion className="-my-px">
        {items.map(([q, a]) => (
          <AccordionItem key={q} title={q}>
            <p className="text-fg-secondary">{a}</p>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}

export const Check = ({ on }: { on: boolean }) =>
  on ? (
    <span className="inline-grid size-6 place-items-center rounded-full bg-status-success text-status-success-text" role="img" aria-label="Yes">
      <CheckIcon className="size-4" aria-hidden />
    </span>
  ) : (
    <span className="inline-grid size-6 place-items-center rounded-full bg-sunken text-fg-tertiary" role="img" aria-label="No">
      <CloseIcon className="size-3.5" aria-hidden />
    </span>
  )
