import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BRANDS } from '../../data/brands'
import { Button } from '@agenticuix/react'
import { catLink } from '../../data/articles'
import { Reads } from '../../components/Articles'
import CarPic from '../../components/CarPic'
import { Pill, RangeBox, Segments, SelectBox, TextBox } from '../../components/form'
import { Breadcrumb, StateSelect, TableCard } from '../../components/ui'
import { LeadModal } from '../../components/widgets'
import { useCalculatorEvent } from '../../lib/analytics'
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
  useCalculatorEvent('EMI', [mode, slug, vid, custom, downPct, rate, years, income, existing])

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
      <p className="mt-2 text-fg-secondary">Pick a car to use its on-road price in your state, or type any loan amount.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid content-start gap-4">
        <div className="card grid content-start gap-6 p-5 sm:p-6">
          <Segments fill label="Price from" value={mode} onChange={setMode} options={[['car', 'Choose a car'], ['amount', 'Enter an amount']]} />
          {mode === 'car' ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <SelectBox label="Car" value={car.slug} onChange={(e) => { setSlug(e.target.value); setVid('') }}>
                  {BRANDS.map((b) => (
                    <optgroup key={b.slug} label={b.name}>
                      {cars.filter((c) => c.brand === b.slug && c.status !== 'upcoming').map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                    </optgroup>
                  ))}
                </SelectBox>
              <SelectBox label="Variant" value={v?.id} onChange={(e) => setVid(e.target.value)}>
                  {vs.map((x) => <option key={x.id} value={x.id}>{x.name} · {lakh(x.price)}</option>)}
                </SelectBox>
              <StateSelect id="state-emi" label="State" />
            </div>
          ) : (
            <TextBox label="Car price (₹)" type="number" min={100000} step={10000} value={custom} onChange={(e) => setCustom(Math.max(0, +e.target.value))} />
          )}
          <p className="text-sm text-fg-secondary">Price used: <b className="text-fg tabular-nums">{inr(price)}</b>{mode === 'car' ? ' on-road' : ''}</p>
          <RangeBox label="Down payment" min={0} max={90} value={downPct} onChange={setDownPct} format={(x) => `${x}%, ${inr(down)}`} />
          <RangeBox label="Interest rate" min={6.5} max={16} step={0.05} value={rate} onChange={setRate} format={(x) => `${x.toFixed(2)}%`} />
          <div>
            <span className="label">Tenure</span>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((y) => <Pill key={y} on={years === y} onClick={() => setYears(y)}>{y} {y === 1 ? 'year' : 'years'}</Pill>)}
            </div>
          </div>
        </div>
          <div className="card p-5 sm:p-6">
            <p className="text-lg font-semibold">Can I afford it?</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <TextBox label="Take-home (₹/month)" type="number" step={5000} value={income} onChange={(e) => setIncome(Math.max(0, +e.target.value))} />
              <TextBox label="Other EMIs (₹/month)" type="number" step={1000} value={existing} onChange={(e) => setExisting(Math.max(0, +e.target.value))} />
            </div>
            <p className={`mt-4 rounded-tile p-4 text-sm font-medium ${ok ? 'bg-status-success text-status-success-text' : 'bg-status-warning text-status-warning-text'}`}>
              {ok ? `Comfortable. Your EMI is within 40% of take-home.` : `Stretch. Keep EMIs under ${inr(maxEmi)}/month.`} At this rate and tenure you can comfortably buy a car up to about <span className="tabular-nums">{lakh(maxCar / 100000)}</span> on-road.
            </p>
            <Link to={`/cars?max=${Math.max(4, Math.floor(maxCar / 100000 / 1.12))}`} className="btn-ghost mt-4 w-full text-sm">See cars in this budget</Link>
          </div>
        </div>
        <div className="grid content-start gap-4">
          <div className="card p-5 sm:p-6">
            {mode === 'car' && <CarPic car={car} className="mb-5 aspect-[16/9] w-full" sizes="380px" />}
            <p className="text-fg-secondary">Your monthly EMI</p>
            <p className="mt-1 text-5xl font-semibold tabular-nums">{inr(e)}</p>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4 text-sm">
              {[['Loan amount', inr(loan)], ['Total interest', inr(total - loan)], ['Total payable', inr(total)], ['Tenure', `${months} months`]].map(([k, x]) => (
                <div key={k}><dt className="text-fg-secondary">{k}</dt><dd className="mt-0.5 text-base font-semibold tabular-nums">{x}</dd></div>
              ))}
            </dl>
            <Button variant="primary" className="mt-5 w-full" onPress={() => setLead(true)}>Check loan offers</Button>
          </div>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="h-sec">Year-by-year repayment</h2>
        <TableCard className="mt-4">
            <thead>
              <tr>
                <th>Year</th>
                <th className="num">Principal paid</th>
                <th className="num">Interest paid</th>
                <th className="max-sm:hidden">Split</th>
                <th className="num">Balance</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((s) => (
                <tr key={s.y}>
                  <td>Year {s.y}</td>
                  <td className="num">{inr(s.principal)}</td>
                  <td className="num">{inr(s.interest)}</td>
                  <td className="max-sm:hidden">
                    <div className="flex h-2.5 w-40 gap-0.5 overflow-hidden rounded-full" aria-hidden>
                      <div className="bg-accent-600" style={{ width: `${(s.principal / (s.principal + s.interest)) * 100}%` }} />
                      <div className="flex-1 bg-pop-orange" />
                    </div>
                  </td>
                  <td className="num font-semibold">{inr(s.bal)}</td>
                </tr>
              ))}
            </tbody>
          </TableCard>
        <p className="mt-3 text-sm text-fg-secondary">Reducing-balance method. Bank processing fees and insurance add-ons are not included. Read our <Link to="/guides/car-loan-tips" className="link">car loan tips</Link>.</p>
      </section>
      <Reads title="Before you sign the loan" want={{ cats: ['Finance & insurance'] }} link={catLink('blog', 'Finance & insurance')} />
      {lead && <LeadModal open onClose={() => setLead(false)} type="loan" car={mode === 'car' ? car : undefined} variant={mode === 'car' ? v?.name : undefined} />}
    </div>
  )
}
