import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BRANDS } from '../../data/brands'
import { Breadcrumb, StateSelect } from '../../components/ui'
import { LeadModal } from '../../components/widgets'
import { emi, onRoad } from '../../lib/calc'
import { inr, lakh } from '../../lib/format'
import { variants, useCars, useTitle } from '../../lib/hooks'
import { useDB } from '../../lib/store'

export default function EmiTool() {
  useTitle('Car loan EMI calculator')
  const cars = useCars()
  const code = useDB((d) => d.stateCode)
  const [mode, setMode] = useState<'car' | 'amount'>('car')
  const [slug, setSlug] = useState('maruti-brezza')
  const car = cars.find((c) => c.slug === slug) ?? cars[0]
  const vs = variants(car)
  const [vid, setVid] = useState('')
  const v = vs.find((x) => x.id === vid) ?? vs[0]
  const [custom, setCustom] = useState(1000000)
  const price = mode === 'car' && v ? onRoad(v.price, v.fuel, code).total : custom
  const [downPct, setDownPct] = useState(20)
  const [rate, setRate] = useState(9)
  const [years, setYears] = useState(5)
  const [income, setIncome] = useState(80000)
  const [existing, setExisting] = useState(0)
  const [lead, setLead] = useState(false)

  const down = Math.round((price * downPct) / 100)
  const loan = price - down
  const months = years * 12
  const e = emi(loan, rate, months)
  const total = e * months
  const schedule = useMemo(() => {
    const r = rate / 1200
    let bal = loan
    const rows: { y: number; principal: number; interest: number; bal: number }[] = []
    for (let y = 1; y <= years; y++) {
      let pp = 0
      let ii = 0
      for (let m = 0; m < 12; m++) {
        const int = bal * r
        const pr = Math.min(bal, e - int)
        ii += int
        pp += pr
        bal -= pr
      }
      rows.push({ y, principal: pp, interest: ii, bal: Math.max(0, bal) })
    }
    return rows
  }, [loan, rate, years, e])

  // Affordability: total EMIs within 40% of take-home
  const maxEmi = Math.max(0, income * 0.4 - existing)
  const r = rate / 1200
  const maxLoan = r ? (maxEmi * ((1 + r) ** months - 1)) / (r * (1 + r) ** months) : maxEmi * months
  const maxCar = maxLoan / (1 - downPct / 100)
  const ok = e <= maxEmi

  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Tools'], ['EMI calculator']]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">Car loan EMI calculator</h1>
      <p className="mt-1 text-fg-secondary">Pick a car to use its on-road price in your state, or type any loan amount.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="card grid gap-5 p-5">
          <div className="flex gap-1 rounded-xl bg-paper p-1" role="group">
            {([['car', 'Choose a car'], ['amount', 'Enter amount']] as const).map(([k, l]) => (
              <button key={k} className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${mode === k ? 'bg-white shadow' : 'text-fg-secondary'}`} onClick={() => setMode(k)}>{l}</button>
            ))}
          </div>
          {mode === 'car' ? (
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="sm:col-span-1">
                <span className="label">Car</span>
                <select className="input" value={car.slug} onChange={(e) => { setSlug(e.target.value); setVid('') }}>
                  {BRANDS.map((b) => (
                    <optgroup key={b.slug} label={b.name}>
                      {cars.filter((c) => c.brand === b.slug && c.status !== 'upcoming').map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                    </optgroup>
                  ))}
                </select>
              </label>
              <label>
                <span className="label">Variant</span>
                <select className="input" value={v?.id} onChange={(e) => setVid(e.target.value)}>
                  {vs.map((x) => <option key={x.id} value={x.id}>{x.name} · {lakh(x.price)}</option>)}
                </select>
              </label>
              <label>
                <span className="label">State</span>
                <StateSelect id="state-emi" />
              </label>
            </div>
          ) : (
            <label>
              <span className="label">Car price (₹)</span>
              <input className="input" type="number" min={100000} step={10000} value={custom} onChange={(e) => setCustom(Math.max(0, +e.target.value))} />
            </label>
          )}
          <p className="text-sm text-fg-secondary">Price used: <b className="text-ink tabular-nums">{inr(price)}</b>{mode === 'car' ? ' on-road' : ''}</p>
          <label>
            <span className="label flex justify-between">Down payment <span className="tabular-nums">{downPct}% · {inr(down)}</span></span>
            <input type="range" min={0} max={90} value={downPct} onChange={(e) => setDownPct(+e.target.value)} />
          </label>
          <label>
            <span className="label flex justify-between">Interest rate <span className="tabular-nums">{rate.toFixed(2)}%</span></span>
            <input type="range" min={6.5} max={16} step={0.05} value={rate} onChange={(e) => setRate(+e.target.value)} />
          </label>
          <div>
            <span className="label">Tenure</span>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((y) => <button key={y} className={`chip ${years === y ? 'chip-on' : ''}`} onClick={() => setYears(y)}>{y} yr</button>)}
            </div>
          </div>
        </div>
        <div className="grid content-start gap-4">
          <div className="text-fg rounded-3xl border border-accent-100 bg-accent-50 p-6">
            <p className="text-fg-secondary">Your monthly EMI</p>
            <p className="font-display text-5xl font-semibold tabular-nums">{inr(e)}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-fg-secondary">Loan amount</dt><dd className="font-semibold tabular-nums">{inr(loan)}</dd></div>
              <div><dt className="text-fg-secondary">Total interest</dt><dd className="font-semibold tabular-nums">{inr(total - loan)}</dd></div>
              <div><dt className="text-fg-secondary">Total payable</dt><dd className="font-semibold tabular-nums">{inr(total)}</dd></div>
              <div><dt className="text-fg-secondary">Tenure</dt><dd className="font-semibold">{months} months</dd></div>
            </dl>
            <button className="btn-primary mt-5 w-full" onClick={() => setLead(true)}>Check loan offers</button>
          </div>
          <div className="card p-5">
            <p className="font-display text-lg font-semibold">Can I afford it?</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <label>
                <span className="text-xs font-semibold text-fg-secondary">Monthly take-home (₹)</span>
                <input className="input !min-h-10" type="number" step={5000} value={income} onChange={(e) => setIncome(Math.max(0, +e.target.value))} />
              </label>
              <label>
                <span className="text-xs font-semibold text-fg-secondary">Existing EMIs (₹)</span>
                <input className="input !min-h-10" type="number" step={1000} value={existing} onChange={(e) => setExisting(Math.max(0, +e.target.value))} />
              </label>
            </div>
            <p className={`mt-3 rounded-xl p-3 text-sm font-semibold ${ok ? 'bg-good-soft text-good' : 'bg-brand-soft text-brand'}`}>
              {ok ? `Comfortable. Your EMI is within 40% of take-home.` : `Stretch. Keep EMIs under ${inr(maxEmi)}/month.`} At this rate and tenure you can comfortably buy a car up to about <span className="tabular-nums">{lakh(maxCar / 100000)}</span> on-road.
            </p>
            <Link to={`/cars?max=${Math.max(4, Math.floor(maxCar / 100000 / 1.12))}`} className="link mt-2 inline-block text-sm">See cars in this budget →</Link>
          </div>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="h-sec">Year-by-year repayment</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
          <table className="tbl">
            <thead>
              <tr>
                <th>Year</th>
                <th className="num">Principal paid</th>
                <th className="num">Interest paid</th>
                <th className="hidden sm:table-cell">Split</th>
                <th className="num">Balance</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((s) => (
                <tr key={s.y}>
                  <td>Year {s.y}</td>
                  <td className="num">{inr(s.principal)}</td>
                  <td className="num">{inr(s.interest)}</td>
                  <td className="hidden sm:table-cell">
                    <div className="flex h-2.5 w-40 overflow-hidden rounded-full bg-paper">
                      <div className="bg-ink" style={{ width: `${(s.principal / (s.principal + s.interest)) * 100}%` }} />
                      <div className="bg-brand" style={{ width: `${(s.interest / (s.principal + s.interest)) * 100}%` }} />
                    </div>
                  </td>
                  <td className="num font-semibold">{inr(s.bal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-fg-secondary">Reducing-balance method. Bank processing fees and insurance add-ons are not included. Read our <Link to="/guides/car-loan-tips" className="link">car loan tips</Link>.</p>
      </section>
      {lead && <LeadModal open onClose={() => setLead(false)} type="loan" car={mode === 'car' ? car : undefined} variant={mode === 'car' ? v?.name : undefined} />}
    </div>
  )
}
