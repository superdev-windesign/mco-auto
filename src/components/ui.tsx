import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { brandBySlug } from '../data/brands'
import { BODY_LABEL, FUEL_UNIT, type CarModel } from '../data/cars'
import { STATES } from '../data/states'
import { lakh } from '../lib/format'
import { setStateCode, toggleWish, useDB, useUser } from '../lib/store'
import CarPic from './CarPic'
import { SeatIcon, ShieldCheckIcon } from '@agenticuix/react'
import CarArt from './CarArt'

export function BrandBadge({ slug, size = 44 }: { slug: string; size?: number }) {
  const b = brandBySlug(slug)
  if (!b) return null
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-xl font-display font-semibold text-white"
      style={{ width: size, height: size, background: b.color, fontSize: size * 0.36 }}
      aria-hidden
    >
      {b.short}
    </span>
  )
}

export function SectionHead({ title, sub, link, linkText = 'View all' }: { title: string; sub?: string; link?: string; linkText?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="h-sec">{title}</h2>
        {sub && <p className="mt-1 max-w-2xl text-fg-secondary">{sub}</p>}
      </div>
      {link && (
        <Link to={link} className="link whitespace-nowrap">
          {linkText} →
        </Link>
      )}
    </div>
  )
}

export function StatusBadge({ car }: { car: CarModel }) {
  if (car.status === 'new') return <span className="rounded-md bg-brand px-2 py-0.5 text-[11px] font-bold text-white">NEW</span>
  if (car.status === 'upcoming') return <span className="rounded-md bg-ink px-2 py-0.5 text-[11px] font-bold text-white">UPCOMING</span>
  return null
}

export function WishButton({ slug, className = '' }: { slug: string; className?: string }) {
  const user = useUser()
  const on = !!user?.wishlist.includes(slug)
  const [hint, setHint] = useState(false)
  return (
    <span className="relative">
      <button
        type="button"
        aria-pressed={on}
        aria-label={on ? 'Remove from shortlist' : 'Add to shortlist'}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          if (!user) {
            setHint(true)
            setTimeout(() => setHint(false), 2200)
            return
          }
          toggleWish(slug)
        }}
        className={`grid h-10 w-10 place-items-center rounded-full border bg-white/95 transition ${on ? 'border-brand text-brand' : 'border-line text-ink-2 hover:border-ink'} ${className}`}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
          <path d="M12 21s-7.5-4.6-9.5-9.2C1 8.2 3.4 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.6 0 6 3.7 4.5 7.3C19.5 16.4 12 21 12 21z" />
        </svg>
      </button>
      {hint && (
        <span className="absolute right-0 top-11 z-20 w-44 rounded-lg bg-ink p-2 text-xs text-white shadow-lg">
          <Link to="/login" className="underline">Sign in</Link> to shortlist cars and get price alerts.
        </span>
      )}
    </span>
  )
}

export function CarCard({ car, showState = false }: { car: CarModel; showState?: boolean }) {
  const b = brandBySlug(car.brand)
  const f = car.fuels[0]
  const mil = car.mileage[f]
  void showState
  return (
    <Link to={`/car/${car.slug}`} className="card group relative flex flex-col overflow-hidden transition-[translate,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative p-1.5">
        <div className="absolute left-3 top-3 z-10 flex gap-1">
          <StatusBadge car={car} />
          {car.owner && car.owner.reports >= 50 && <span className="rounded-md bg-good px-2 py-0.5 text-[11px] font-bold text-white">REAL MILEAGE</span>}
        </div>
        <div className="absolute right-3 top-3 z-10">
          <WishButton slug={car.slug} />
        </div>
        <CarPic car={car} prefer="cutout" className="aspect-[16/10] w-full" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold uppercase text-fg-secondary">{b?.name}</p>
        <h3 className="text-lg font-bold leading-snug group-hover:text-brand">{car.name}</h3>
        <p className="mt-1 text-sm text-fg-secondary">
          {BODY_LABEL[car.body]} · {car.fuels.join(' / ')} · {car.trans.map((t) => (t === 'Manual' ? 'MT' : t === 'Automatic' ? 'AT' : t)).join(', ')}
        </p>
        <p className="mt-2 flex flex-wrap gap-1">
          <span className="inline-flex items-center gap-1 rounded-chip bg-sunken px-1.5 py-0.5 text-xs text-fg-secondary">
            <ShieldCheckIcon className="size-3.5" aria-hidden />
            {car.ncap ? `${car.ncap}★ NCAP` : 'Not crash-tested'} · {car.airbags} airbags
          </span>
          <span className="inline-flex items-center gap-1 rounded-chip bg-sunken px-1.5 py-0.5 text-xs text-fg-secondary">
            <SeatIcon className="size-3.5" aria-hidden />
            {car.seats} seats
          </span>
        </p>
        <p className="mt-1 text-sm text-fg-secondary">
          {car.status === 'upcoming' ? `Expected ${car.expected}` : mil ? `${f === 'Electric' ? 'Range' : 'Claimed'} ${mil} ${FUEL_UNIT[f]}` : '—'}
          {car.owner && car.fuels[0] !== 'Electric' && <span className="text-good"> · Owners: {car.owner.city} city</span>}
        </p>
        <div className="mt-auto pt-3">
          <p className="text-xl font-semibold tabular-nums">
            {lakh(car.price[0])} <span className="text-sm font-medium text-fg-secondary">{car.status === 'upcoming' ? 'expected' : 'onwards'}</span>
          </p>
          <p className="text-xs text-fg-secondary">Indicative ex-showroom, Delhi</p>
        </div>
      </div>
    </Link>
  )
}

export function StateSelect({ className = '', id = 'state' }: { className?: string; id?: string }) {
  const code = useDB((d) => d.stateCode)
  return (
    <select id={id} className={`input ${className}`} value={code} onChange={(e) => setStateCode(e.target.value)} aria-label="Select state for on-road price">
      {STATES.map((s) => (
        <option key={s.code} value={s.code}>
          {s.name}
        </option>
      ))}
    </select>
  )
}

export function Breadcrumb({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-fg-secondary">
      {items.map(([label, to], i) => (
        <span key={i}>
          {i > 0 && <span className="mx-1.5">›</span>}
          {to ? (
            <Link to={to} className="hover:text-ink hover:underline">
              {label}
            </Link>
          ) : (
            <span className="text-ink-2">{label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-3" onClick={onClose} role="dialog" aria-modal aria-label={title}>
      <div className="card max-h-[92vh] w-full max-w-lg overflow-y-auto p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-paper" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card grid place-items-center gap-2 p-10 text-center">
      <p className="text-lg font-bold">{title}</p>
      {children && <div className="text-fg-secondary">{children}</div>}
    </div>
  )
}

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line">
      {items.map(([q, a]) => (
        <details key={q} className="group p-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold">
            {q}
            <span className="text-brand transition group-open:rotate-45">＋</span>
          </summary>
          <p className="mt-2 text-fg-secondary">{a}</p>
        </details>
      ))}
    </div>
  )
}

export const Check = ({ on }: { on: boolean }) =>
  on ? (
    <span className="font-bold text-good" aria-label="Yes">✓</span>
  ) : (
    <span className="text-fg-secondary" aria-label="No">—</span>
  )
