import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, CheckIcon, FeaturedIcon } from '@agenticuix/react'
import type { CarModel, Fuel } from '../data/cars'
import { stateByCode } from '../data/states'
import { carItems, track, useCalculatorEvent } from '../lib/analytics'
import { emi, evTax, onRoad } from '../lib/calc'
import { inr, lakh } from '../lib/format'
import { addLead, useDB, useUser, type LeadType } from '../lib/store'
import { Pill, RangeBox, SelectBox, TextArea, TextBox } from './form'
import { Modal, TableCard } from './ui'

// The business WhatsApp number, with 91 in front and digits only. Until it is set, the site shows no
// WhatsApp buttons.
export const WA_NUMBER: string = ''

export function waLink(text: string) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`
}

export function OnRoadTable({ ex, fuel }: { ex: number; fuel: Fuel }) {
  const code = useDB((d) => d.stateCode)
  const st = stateByCode(code)
  const o = onRoad(ex, fuel, code)
  const ev = fuel === 'Electric' ? evTax(st) : null
  const evNote = !ev ? '' : ev.over ? `. The EV concession ended: ${ev.until}` : ev.rule ? `. For EVs: ${ev.rule}${ev.until ? `, until ${ev.until}` : ''}` : ''
  const rows: [string, number, string?][] = [
    ['Ex-showroom price', o.ex, 'Includes GST'],
    [`Road tax (RTO)`, o.roadTax, `${o.taxRate}% in ${st.name}${evNote}`],
    ['Registration, HSRP & smart card', o.reg],
    ['Insurance (1 yr OD + 3 yr TP)', o.insurance, 'Estimate'],
  ]
  if (o.tcs) rows.push(['TCS', o.tcs, '1% above ₹10 lakh, claimable in ITR'])
  rows.push(['FASTag', o.fastag])
  if (o.local) rows.push([o.localLabel ?? 'Local charges', o.local])
  return (
    <div>
      <TableCard>
        <thead>
          <tr>
            <th>Charge</th>
            <th className="num">Amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([h, a, n]) => (
            <tr key={h}>
              <td>
                {h}
                {n && <span className="mt-0.5 block text-xs text-fg-secondary">{n}</span>}
              </td>
              <td className="num">{inr(a)}</td>
            </tr>
          ))}
          <tr className="is-total">
            <td>On-road price in {st.name}</td>
            <td className="num text-lg">{inr(o.total)}</td>
          </tr>
        </tbody>
      </TableCard>
      {ev?.ask && <p className="mt-3 text-sm"><b className="font-semibold">EV road tax in {st.name}:</b> {ev.ask} Ask the dealer for a quote that shows this line.</p>}
      <p className="mt-3 text-sm text-fg-secondary">Estimate. Dealer handling, accessories and extended warranty are extra. Confirm with your dealer.</p>
    </div>
  )
}

export function EmiCalc({ price, compact = false }: { price: number; compact?: boolean }) {
  const [down, setDown] = useState(Math.round(price * 0.2))
  const [rate, setRate] = useState(9)
  const [months, setMonths] = useState(60)
  useCalculatorEvent('EMI', [down, rate, months])
  const loan = Math.max(0, price - down)
  const e = emi(loan, rate, months)
  const interest = e * months - loan
  const pct = loan + interest > 0 ? (loan / (loan + interest)) * 100 : 100
  return (
    <div className={`grid gap-6 ${compact ? '' : 'md:grid-cols-[1fr_300px]'}`}>
      <div className="grid content-start gap-6">
        <RangeBox label="Down payment" min={0} max={Math.round(price * 0.9)} step={5000} value={Math.min(down, price)} onChange={setDown} format={inr} />
        <RangeBox label="Interest rate" min={6.5} max={16} step={0.05} value={rate} onChange={setRate} format={(v) => `${v.toFixed(2)}% p.a.`} />
        <div>
          <p className="label">Tenure</p>
          <div className="flex flex-wrap gap-2">
            {[36, 48, 60, 72, 84].map((m) => (
              <Pill key={m} on={months === m} onClick={() => setMonths(m)}>
                {m / 12} years
              </Pill>
            ))}
          </div>
        </div>
      </div>
      <div className="rounded-tile border border-line bg-sunken p-5 text-fg">
        <p className="text-sm text-fg-secondary">Monthly EMI</p>
        <p className="mt-1 text-4xl font-semibold tabular-nums">{inr(e)}</p>
        <p className="mt-1 text-sm text-fg-secondary">for {months} months</p>
        <div className="mt-5 flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-hidden>
          <div className="h-full bg-accent-600 transition-[width] duration-300" style={{ width: `${pct}%` }} />
          <div className="h-full flex-1 bg-pop-orange" />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="flex items-center gap-1.5 text-fg-secondary"><span className="size-2 rounded-full bg-accent-600" aria-hidden />Loan amount</dt>
            <dd className="mt-0.5 font-semibold tabular-nums">{inr(loan)}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 text-fg-secondary"><span className="size-2 rounded-full bg-pop-orange" aria-hidden />Total interest</dt>
            <dd className="mt-0.5 font-semibold tabular-nums">{inr(interest)}</dd>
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
  useEffect(() => {
    if (open) track('lead_form_open', { lead_type: type, ...carItems({ slug: car?.slug, variant }) })
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [f, setF] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', city: user?.city ?? '', date: '', slot: 'Morning', message: '' })
  const minDate = useMemo(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10), [])
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const close = () => {
    setDone(false)
    setErr('')
    onClose()
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (f.name.trim().length < 2) return setErr('Please enter your name.')
    if (!/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, '').slice(-10))) return setErr('Please enter a valid 10-digit mobile number.')
    if (type === 'test-drive' && !f.date) return setErr('Please pick a date.')
    setErr('')
    setBusy(true)
    try {
      await addLead({ type, name: f.name.trim(), phone: f.phone.trim(), city: f.city.trim(), car: car?.slug, variant, date: f.date || undefined, slot: type === 'test-drive' ? f.slot : undefined, message: f.message.trim() || undefined })
      setDone(true)
    } catch (x) {
      setErr((x as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const waText = `Hi Motor Cosmo, I'm interested in the ${car ? car.name : 'a car'}${variant ? ' (' + variant + ')' : ''}. Name: ${f.name}. City: ${f.city}.`
  return (
    <Modal open={open} onClose={close} title={TITLES[type] + (car ? `: ${car.name}` : '')}>
      {done ? (
        <div className="grid justify-items-center gap-3 text-center">
          <FeaturedIcon icon={CheckIcon} color="success" size="lg" />
          <p className="text-lg font-semibold">Request received</p>
          <p className="text-fg-secondary">
            We will call you on {f.phone}.
            {type === 'test-drive' && ` Your preferred slot is ${f.date}, ${f.slot.toLowerCase()}.`}
          </p>
          {type === 'whatsapp' && (
            <a className="btn-wa" href={waLink(waText)} target="_blank" rel="noreferrer">
              Open WhatsApp chat
            </a>
          )}
          {user ? <Link className="link" to="/account" onClick={close}>Track it in My Garage</Link> : <p className="text-sm text-fg-secondary"><Link className="link" to="/login" onClick={close}>Sign in with Google</Link> before your next request to track it in My Garage.</p>}
          <Button variant="secondary" onPress={close}>Close</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextBox label="Full name" value={f.name} onChange={set('name')} autoComplete="name" required />
            <TextBox label="Mobile number" type="tel" value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" required />
          </div>
          <TextBox label="City" value={f.city} onChange={set('city')} autoComplete="address-level2" />
          {type === 'test-drive' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextBox label="Preferred date" type="date" min={minDate} value={f.date} onChange={set('date')} />
              <SelectBox label="Time slot" value={f.slot} onChange={set('slot')}>
                <option>Morning</option>
                <option>Afternoon</option>
                <option>Evening</option>
              </SelectBox>
            </div>
          )}
          {(type === 'contact' || type === 'loan' || type === 'quote') && <TextArea label={type === 'loan' ? 'Loan amount and tenure (optional)' : 'Message (optional)'} value={f.message} onChange={set('message')} />}
          {err && <p className="text-sm font-medium text-status-danger-text" role="alert">{err}</p>}
          <button className={type === 'whatsapp' ? 'btn-wa' : 'btn-primary'} disabled={busy}>{busy ? 'Sending...' : type === 'whatsapp' ? 'Continue to WhatsApp' : 'Submit request'}</button>
          <p className="text-sm text-fg-secondary">By submitting, you agree that Motor Cosmo, or a dealer for this car, may contact you about this enquiry.</p>
        </form>
      )}
    </Modal>
  )
}

export function PriceLine({ car }: { car: CarModel }) {
  return <span className="tabular-nums">{lakh(car.price[0])} – {lakh(car.price[1]).replace('₹', '')}</span>
}
