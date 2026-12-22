import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { CarModel, Fuel } from '../data/cars'
import { stateByCode } from '../data/states'
import { emi, onRoad } from '../lib/calc'
import { inr, lakh } from '../lib/format'
import { addLead, useDB, useUser, type LeadType } from '../lib/store'
import { Modal } from './ui'

// WhatsApp number shown across the site. Replace with the real business number.
export const WA_NUMBER = '919000000000'

export function waLink(text: string) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`
}

export function OnRoadTable({ ex, fuel }: { ex: number; fuel: Fuel }) {
  const code = useDB((d) => d.stateCode)
  const st = stateByCode(code)
  const o = onRoad(ex, fuel, code)
  const rows: [string, number, string?][] = [
    ['Ex-showroom price', o.ex, 'Includes GST'],
    [`Road tax (RTO)`, o.roadTax, `${o.taxRate}% in ${st.name}${fuel === 'Electric' && o.taxRate === 0 ? ', EV waiver' : ''}`],
    ['Registration, HSRP & smart card', o.reg],
    ['Insurance (1 yr OD + 3 yr TP)', o.insurance, 'Estimate'],
  ]
  if (o.tcs) rows.push(['TCS', o.tcs, '1% above ₹10 lakh, claimable in ITR'])
  rows.push(['FASTag', o.fastag])
  if (o.local) rows.push([o.localLabel ?? 'Local charges', o.local])
  return (
    <div>
      <table className="tbl">
        <thead>
          <tr>
            <th>Head</th>
            <th className="num">Amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([h, a, n]) => (
            <tr key={h}>
              <td>
                {h}
                {n && <span className="block text-xs text-fg-secondary">{n}</span>}
              </td>
              <td className="num">{inr(a)}</td>
            </tr>
          ))}
          <tr>
            <td className="font-bold">On-road price, {st.name}</td>
            <td className="num text-lg font-semibold text-brand">{inr(o.total)}</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-2 text-xs text-fg-secondary">Estimate. Dealer handling, accessories and extended warranty are extra. Confirm with your dealer.</p>
    </div>
  )
}

export function EmiCalc({ price, compact = false }: { price: number; compact?: boolean }) {
  const [down, setDown] = useState(Math.round(price * 0.2))
  const [rate, setRate] = useState(9)
  const [months, setMonths] = useState(60)
  const loan = Math.max(0, price - down)
  const e = emi(loan, rate, months)
  const interest = e * months - loan
  const pct = loan + interest > 0 ? (loan / (loan + interest)) * 100 : 100
  return (
    <div className={`grid gap-5 ${compact ? '' : 'md:grid-cols-[1fr_300px]'}`}>
      <div className="grid gap-4">
        <label>
          <span className="label flex justify-between">
            Down payment <span className="tabular-nums">{inr(down)}</span>
          </span>
          <input type="range" min={0} max={Math.round(price * 0.9)} step={5000} value={Math.min(down, price)} onChange={(e) => setDown(+e.target.value)} />
        </label>
        <label>
          <span className="label flex justify-between">
            Interest rate <span className="tabular-nums">{rate.toFixed(2)}% p.a.</span>
          </span>
          <input type="range" min={6.5} max={16} step={0.05} value={rate} onChange={(e) => setRate(+e.target.value)} />
        </label>
        <div>
          <span className="label">Tenure</span>
          <div className="flex flex-wrap gap-2">
            {[36, 48, 60, 72, 84].map((m) => (
              <button key={m} type="button" className={`chip ${months === m ? 'chip-on' : ''}`} onClick={() => setMonths(m)}>
                {m / 12} yr
              </button>
            ))}
            <input type="number" min={6} max={96} className="input !min-h-9 !w-24 !py-0 text-sm" value={months} onChange={(e) => setMonths(Math.max(1, Math.min(96, +e.target.value || 1)))} aria-label="Custom tenure in months" />
          </div>
        </div>
      </div>
      <div className="text-fg rounded-2xl border border-accent-100 bg-accent-50 p-5">
        <p className="text-sm text-fg-secondary">Monthly EMI</p>
        <p className="font-display text-4xl font-semibold tabular-nums">{inr(e)}</p>
        <p className="mt-1 text-sm text-fg-secondary">for {months} months</p>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/20" aria-hidden>
          <div className="h-full bg-brand" style={{ width: `${pct}%` }} />
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <div>
            <dt className="text-fg-secondary">Loan amount</dt>
            <dd className="font-semibold tabular-nums">{inr(loan)}</dd>
          </div>
          <div>
            <dt className="text-fg-secondary">Total interest</dt>
            <dd className="font-semibold tabular-nums">{inr(interest)}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}

const TITLES: Record<LeadType, string> = {
  'test-drive': 'Book a free test drive',
  quote: 'Get the best on-road price',
  whatsapp: 'Enquire on WhatsApp',
  contact: 'Contact us',
  callback: 'Request a call-back',
  loan: 'Check car loan offers',
}

export function LeadModal({ open, onClose, type, car, variant }: { open: boolean; onClose: () => void; type: LeadType; car?: CarModel; variant?: string }) {
  const user = useUser()
  const [done, setDone] = useState(false)
  const [err, setErr] = useState('')
  const [f, setF] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', city: user?.city ?? '', date: '', slot: 'Morning', message: '' })
  const minDate = useMemo(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10), [])
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const close = () => {
    setDone(false)
    setErr('')
    onClose()
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (f.name.trim().length < 2) return setErr('Please enter your name.')
    if (!/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, '').slice(-10))) return setErr('Please enter a valid 10-digit mobile number.')
    if (type === 'test-drive' && !f.date) return setErr('Please pick a date.')
    addLead({ type, name: f.name.trim(), phone: f.phone.trim(), city: f.city.trim(), car: car?.slug, variant, date: f.date || undefined, slot: type === 'test-drive' ? f.slot : undefined, message: f.message.trim() || undefined })
    setDone(true)
  }
  const waText = `Hi MCO Auto, I'm interested in the ${car ? car.name : 'a car'}${variant ? ' (' + variant + ')' : ''}. Name: ${f.name}. City: ${f.city}.`
  return (
    <Modal open={open} onClose={close} title={TITLES[type] + (car ? ` · ${car.name}` : '')}>
      {done ? (
        <div className="grid gap-3 text-center">
          <p className="text-4xl">✓</p>
          <p className="text-lg font-bold">Request received</p>
          <p className="text-fg-secondary">
            A dealer partner will call you on {f.phone}.
            {type === 'test-drive' && ` Your preferred slot is ${f.date}, ${f.slot.toLowerCase()}.`}
          </p>
          {type === 'whatsapp' && (
            <a className="btn-wa" href={waLink(waText)} target="_blank" rel="noreferrer">
              Open WhatsApp chat
            </a>
          )}
          {user ? <Link className="link" to="/account" onClick={close}>Track it in My Garage</Link> : <p className="text-sm text-fg-secondary"><Link className="link" to="/signup" onClick={close}>Create an account</Link> to track your requests.</p>}
          <button className="btn-ghost" onClick={close}>Close</button>
        </div>
      ) : (
        <form onSubmit={submit} className="grid gap-3" noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className="label">Full name</span>
              <input className="input" value={f.name} onChange={set('name')} autoComplete="name" required />
            </label>
            <label>
              <span className="label">Mobile number</span>
              <input className="input" value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" required />
            </label>
          </div>
          <label>
            <span className="label">City</span>
            <input className="input" value={f.city} onChange={set('city')} autoComplete="address-level2" />
          </label>
          {type === 'test-drive' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <label>
                <span className="label">Preferred date</span>
                <input type="date" min={minDate} className="input" value={f.date} onChange={set('date')} />
              </label>
              <label>
                <span className="label">Time slot</span>
                <select className="input" value={f.slot} onChange={set('slot')}>
                  <option>Morning</option>
                  <option>Afternoon</option>
                  <option>Evening</option>
                </select>
              </label>
            </div>
          )}
          {(type === 'contact' || type === 'loan' || type === 'quote') && (
            <label>
              <span className="label">{type === 'loan' ? 'Loan amount and tenure (optional)' : 'Message (optional)'}</span>
              <textarea className="input min-h-24 py-2" value={f.message} onChange={set('message')} />
            </label>
          )}
          {err && <p className="text-sm font-semibold text-brand" role="alert">{err}</p>}
          <button className={type === 'whatsapp' ? 'btn-wa' : 'btn-primary'}>{type === 'whatsapp' ? 'Continue to WhatsApp' : 'Submit request'}</button>
          <p className="text-xs text-fg-secondary">By submitting, you agree to be contacted by MCO Auto and its dealer partners about this enquiry.</p>
        </form>
      )}
    </Modal>
  )
}

export function PriceLine({ car }: { car: CarModel }) {
  return <span className="tabular-nums">{lakh(car.price[0])} – {lakh(car.price[1]).replace('₹', '')}</span>
}
