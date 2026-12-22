import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BRANDS, brandBySlug } from '../../data/brands'
import { BODY_LABEL, type Body, type CarModel, type Fuel, type Status, type Trans } from '../../data/cars'
import { bodyToText, textToBody, type Article, type NewsCat } from '../../data/news'
import { Button, Chip, PlusIcon, ProgressBar, Skeleton, Tab, TabList, Tabs, type ChipColor } from '@agenticuix/react'
import CarPic from '../../components/CarPic'
import { SelectBox, TextArea, TextBox, Tick } from '../../components/form'
import { Empty, Modal, TableCard } from '../../components/ui'
import { fmtDate, lakh, slugify } from '../../lib/format'
import { findVariant, useCars, useTitle } from '../../lib/hooks'
import { api } from '../../lib/api'
import { deleteCar, resetEdits, update, upsertCar, useDB, useUser, type ComparisonReport, type Lead, type LeadStatus, type MileageReport, type User } from '../../lib/store'

const TABS: [string, string][] = [
  ['dashboard', 'Dashboard'],
  ['cars', 'Cars & prices'],
  ['leads', 'Leads'],
  ['comparisons', 'Comparison reports'],
  ['reports', 'Mileage reports'],
  ['news', 'News'],
  ['users', 'Users'],
  ['settings', 'Settings'],
]
const FUELS: Fuel[] = ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid']
const TRANS: Trans[] = ['Manual', 'AMT', 'CVT', 'DCT', 'Automatic']
const LEAD_STATUS: LeadStatus[] = ['new', 'contacted', 'scheduled', 'closed']
const CATS: NewsCat[] = ['Launch', 'Price update', 'Facelift', 'Sales', 'EV', 'Spy shots', 'Upcoming', 'Tips']

const TONE: Record<string, ChipColor> = { live: 'gray', new: 'blue', upcoming: 'purple', pending: 'yellow', approved: 'lime', rejected: 'rose' }

interface AdminData {
  users: User[]
  leads: Lead[]
  reports: MileageReport[]
  comparisons: (ComparisonReport & { name: string; email: string })[]
}
interface AdminCtx extends AdminData {
  setLead: (id: string, status: LeadStatus) => void
  setReport: (id: string, status: 'approved' | 'rejected') => void
}
const AdminContext = createContext<AdminCtx>(null!)
const useAdmin = () => useContext(AdminContext)

function LocalNote() {
  return <p className="mb-4 rounded-tile border border-line bg-sunken p-3 text-sm text-fg-secondary">Edits here show only in your own browser, so you can check them first. Visitors see them after the next website update.</p>
}

function Stat({ label, value, sub, to }: { label: string; value: string | number; sub?: string; to?: string }) {
  const inner = (
    <>
      <p className="text-sm text-fg-secondary">{label}</p>
      <p className="text-3xl font-semibold tabular-nums">{value}</p>
      {sub && <p className="text-xs text-fg-secondary">{sub}</p>}
    </>
  )
  return to ? <Link to={to} className="card-link p-4">{inner}</Link> : <div className="card p-4">{inner}</div>
}

function Dashboard() {
  const cars = useCars()
  const { leads, reports, users, comparisons } = useAdmin()
  const byType = leads.reduce<Record<string, number>>((a, l) => ((a[l.type] = (a[l.type] ?? 0) + 1), a), {})
  const maxT = Math.max(1, ...Object.values(byType))
  const carLeads = leads.reduce<Record<string, number>>((a, l) => (l.car ? ((a[l.car] = (a[l.car] ?? 0) + 1), a) : a), {})
  const topCars = Object.entries(carLeads).sort((a, b) => b[1] - a[1]).slice(0, 5)
  return (
    <div className="grid gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Cars listed" value={cars.length} sub={`${cars.filter((c) => c.status === 'upcoming').length} upcoming`} to="/admin?tab=cars" />
        <Stat label="New leads" value={leads.filter((l) => l.status === 'new').length} sub={`${leads.length} total`} to="/admin?tab=leads" />
        <Stat label="Reports to review" value={reports.filter((r) => r.status === 'pending').length} to="/admin?tab=reports" />
        <Stat label="Registered users" value={users.length} to="/admin?tab=users" />
        <Stat label="Comparison reports" value={comparisons.length} to="/admin?tab=comparisons" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="text-lg font-semibold">Leads by type</h3>
          <div className="mt-3 grid gap-2">
            {Object.entries(byType).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[110px_minmax(0,1fr)_32px] items-center gap-3 text-sm">
                <span className="capitalize">{k.replace('-', ' ')}</span>
                <ProgressBar aria-label={k} value={(v / maxT) * 100} size="sm" />
                <span className="num font-semibold">{v}</span>
              </div>
            ))}
            {!leads.length && <p className="text-sm text-fg-secondary">No leads yet.</p>}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="text-lg font-semibold">Most-enquired cars</h3>
          <ol className="mt-3 grid gap-2 text-sm">
            {topCars.map(([s, n], i) => (
              <li key={s} className="flex justify-between"><span>{i + 1}. {cars.find((c) => c.slug === s)?.name ?? s}</span><b>{n}</b></li>
            ))}
            {!topCars.length && <li className="text-fg-secondary">No car enquiries yet.</li>}
          </ol>
        </div>
      </div>
      <div className="card p-5">
        <h3 className="text-lg font-semibold">Latest leads</h3>
        <LeadsTable leads={leads.slice(0, 5)} />
      </div>
    </div>
  )
}

function CarEditor({ car, onClose }: { car: CarModel | null; onClose: () => void }) {
  const blank: CarModel = {
    slug: '', brand: 'tata', name: '', body: 'compact-suv', fuels: ['Petrol'], trans: ['Manual'], price: [8, 12], mileage: { Petrol: 18 },
    engine: '', power: '', torque: '', seats: 5, airbags: 6, ncap: 0, boot: 350, dims: [3995, 1780, 1600, 2500], gc: 190, trims: ['Base', 'Mid', 'Top'],
    colours: [['Arctic White', '#f2f3f4'], ['Midnight Black', '#17181b'], ['Flame Red', '#c0212b']], launched: new Date().toISOString().slice(0, 7), status: 'new',
    pros: [], cons: [], rivals: [], warranty: '3 yr / 1,00,000 km standard',
  }
  const [c, setC] = useState<CarModel>(() => structuredClone(car ?? blank))
  const [err, setErr] = useState('')
  const isNew = !car
  const set = <K extends keyof CarModel>(k: K, v: CarModel[K]) => setC({ ...c, [k]: v })
  const toggle = <T extends string>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])
  const save = () => {
    if (!c.name.trim()) return setErr('Name is required.')
    if (!(c.price[0] > 0) || c.price[1] < c.price[0]) return setErr('Check the price range: max must be at least min.')
    if (!c.fuels.length || !c.trans.length) return setErr('Pick at least one fuel and one transmission.')
    const slug = c.slug || slugify(`${brandBySlug(c.brand)?.name ?? c.brand} ${c.name}`).replace(/^maruti-suzuki-/, 'maruti-').replace(/^mercedes-benz-/, 'mercedes-benz-')
    upsertCar({ ...c, slug, trims: c.trims.filter(Boolean).length ? c.trims.filter(Boolean) : ['Standard'] }, car && car.launched !== c.launched ? 'FACELIFT' : 'PRICE')
    onClose()
  }
  return (
    <Modal open size="lg" onClose={onClose} title={isNew ? 'Add a car' : `Edit ${car!.name}`}>
      <div className="grid gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectBox label="Brand" value={c.brand} onChange={(e) => set('brand', e.target.value)} disabled={!isNew}>
              {BRANDS.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
            </SelectBox>
          <TextBox label="Model name" value={c.name} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <TextBox label="Min price (₹ L)" type="number" step="0.01" value={c.price[0]} onChange={(e) => set('price', [+e.target.value, c.price[1]])} />
          <TextBox label="Max price (₹ L)" type="number" step="0.01" value={c.price[1]} onChange={(e) => set('price', [c.price[0], +e.target.value])} />
          <SelectBox label="Status" value={c.status} onChange={(e) => set('status', e.target.value as Status)}>
              <option value="live">On sale</option><option value="new">New launch</option><option value="upcoming">Upcoming</option>
            </SelectBox>
        </div>
        {c.status === 'upcoming' && <TextBox label="Expected launch" value={c.expected ?? ''} onChange={(e) => set('expected', e.target.value)} placeholder="e.g. March 2027" />}
        <div className="grid gap-3 sm:grid-cols-3">
          <SelectBox label="Body" value={c.body} onChange={(e) => set('body', e.target.value as Body)}>
              {Object.entries(BODY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </SelectBox>
          <TextBox label="Seats" type="number" value={c.seats} onChange={(e) => set('seats', +e.target.value)} />
          <TextBox label="Launched (YYYY-MM)" value={c.launched} onChange={(e) => set('launched', e.target.value)} />
        </div>
        <fieldset>
          <legend className="label">Fuels & claimed mileage</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {FUELS.map((f) => (
              <div key={f} className="flex items-center gap-2">
                <Tick className="w-28 shrink-0" checked={c.fuels.includes(f)} onChange={() => setC({ ...c, fuels: toggle(c.fuels, f) })}>{f}</Tick>
                {c.fuels.includes(f) && <TextBox className="!w-60" type="number" step="0.01" aria-label={`${f} mileage`} value={c.mileage[f] ?? ''} onChange={(e) => set('mileage', { ...c.mileage, [f]: +e.target.value })} />}
              </div>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="label">Transmissions</legend>
          <div className="flex flex-wrap gap-3">
            {TRANS.map((t) => <Tick key={t} checked={c.trans.includes(t)} onChange={() => setC({ ...c, trans: toggle(c.trans, t) })}>{t}</Tick>)}
          </div>
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-3">
          <TextBox label="Engine" value={c.engine} onChange={(e) => set('engine', e.target.value)} />
          <TextBox label="Power" value={c.power} onChange={(e) => set('power', e.target.value)} />
          <TextBox label="Torque" value={c.torque} onChange={(e) => set('torque', e.target.value)} />
          <TextBox label="Airbags" type="number" value={c.airbags} onChange={(e) => set('airbags', +e.target.value)} />
          <TextBox label="NCAP stars" type="number" min={0} max={5} value={c.ncap} onChange={(e) => set('ncap', +e.target.value)} />
          <TextBox label="Boot (L)" type="number" value={c.boot} onChange={(e) => set('boot', +e.target.value)} />
        </div>
        <TextBox label="Trims (comma separated, low to high)" value={c.trims.join(', ')} onChange={(e) => set('trims', e.target.value.split(',').map((s) => s.trim()))} />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextArea label="Pros (one per line)" value={c.pros.join('\n')} onChange={(e) => set('pros', e.target.value.split('\n').filter(Boolean))} />
          <TextArea label="Cons (one per line)" value={c.cons.join('\n')} onChange={(e) => set('cons', e.target.value.split('\n').filter(Boolean))} />
        </div>
        {err && <p className="text-sm font-medium text-status-danger-text" role="alert">{err}</p>}
        <p className="text-xs text-fg-secondary">Saving a lower starting price logs a price change and alerts users who shortlisted this car or saved a matching search.</p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onPress={onClose}>Cancel</Button>
          <Button variant="primary" onPress={save}>{isNew ? 'Add car' : 'Save changes'}</Button>
        </div>
      </div>
    </Modal>
  )
}

function CarsTab() {
  const cars = useCars()
  const [q, setQ] = useState('')
  const [brand, setBrand] = useState('')
  const [edit, setEdit] = useState<CarModel | null | 'new'>(null)
  const [confirm, setConfirm] = useState<CarModel | null>(null)
  const [quick, setQuick] = useState<Record<string, string>>({})
  const list = cars.filter((c) => (!brand || c.brand === brand) && `${c.name} ${brandBySlug(c.brand)?.name}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <TextBox className="!w-60" placeholder="Search cars" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search cars" />
        <SelectBox className="!w-48" value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Filter by brand">
          <option value="">All brands</option>
          {BRANDS.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
        </SelectBox>
        <Button variant="primary" leadingIcon={PlusIcon} className="ml-auto" onPress={() => setEdit('new')}>Add car</Button>
      </div>
      <TableCard className="mt-4" minWidth={860}>
          <thead>
            <tr><th>Car</th><th>Status</th><th className="num">Price range</th><th>Quick price update (min ₹ L)</th><th></th></tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.slug}>
                <td><div className="flex items-center gap-3"><CarPic car={c} className="h-12 w-[76px] shrink-0" sizes="80px" /><div><Link to={`/car/${c.slug}`} className="font-semibold transition-colors duration-200 hover:text-accent-700">{brandBySlug(c.brand)?.name} {c.name}</Link><span className="block text-sm text-fg-secondary">{BODY_LABEL[c.body]}, {c.fuels.join(', ')}</span></div></div></td>
                <td><Chip variant="compact" color={TONE[c.status]} className="capitalize">{c.status}</Chip></td>
                <td className="num">{lakh(c.price[0])} – {lakh(c.price[1]).replace('₹', '')}</td>
                <td>
                  <form
                    className="flex gap-1"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const v = parseFloat(quick[c.slug] ?? '')
                      if (!(v > 0)) return
                      const diff = v - c.price[0]
                      upsertCar({ ...c, price: [v, Math.max(v, Math.round((c.price[1] + diff) * 100) / 100)] })
                      setQuick({ ...quick, [c.slug]: '' })
                    }}
                  >
                    <TextBox className="!w-60" type="number" step="0.01" placeholder={String(c.price[0])} value={quick[c.slug] ?? ''} onChange={(e) => setQuick({ ...quick, [c.slug]: e.target.value })} aria-label={`New starting price for ${c.name}`} />
                    <Button type="submit" variant="secondary">Set</Button>
                  </form>
                </td>
                <td className="whitespace-nowrap">
                  <Button variant="ghost" size="sm" onPress={() => setEdit(c)}>Edit</Button>
                  <Button variant="ghost" size="sm" onPress={() => setConfirm(c)}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      {edit && <CarEditor car={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
      {confirm && (
        <Modal open onClose={() => setConfirm(null)} title={`Delete ${confirm.name}?`}>
          <p className="text-fg-secondary">This removes the car from the site and logs it as discontinued. You can restore all demo data from Settings.</p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onPress={() => setConfirm(null)}>Cancel</Button>
            <Button variant="danger" onPress={() => { deleteCar(confirm.slug); setConfirm(null) }}>Delete car</Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function LeadsTable({ leads }: { leads: Lead[] }) {
  const cars = useCars()
  const { setLead } = useAdmin()
  if (!leads.length) return <p className="mt-3 text-sm text-fg-secondary">No leads match.</p>
  return (
    <TableCard className="mt-3" minWidth={860}>
        <thead>
          <tr><th>When</th><th>Type</th><th>Customer</th><th>Car</th><th>Details</th><th>Status</th></tr>
        </thead>
        <tbody>
          {leads.map((l) => (
            <tr key={l.id}>
              <td className="whitespace-nowrap text-sm text-fg-secondary">{fmtDate(l.created)}</td>
              <td className="font-semibold capitalize">{l.type.replace('-', ' ')}</td>
              <td className="text-sm"><b>{l.name}</b><span className="block text-fg-secondary">{[l.phone, l.email, l.city].filter(Boolean).join(', ')}</span></td>
              <td className="text-sm">{cars.find((c) => c.slug === l.car)?.name ?? '—'}{l.variant && <span className="block text-xs text-fg-secondary">{l.variant}</span>}</td>
              <td className="text-sm">{l.date ? `${l.date}, ${l.slot}` : l.message ?? '—'}</td>
              <td>
                <SelectBox className="!w-48" value={l.status} onChange={(e) => setLead(l.id, e.target.value as LeadStatus)} aria-label={`Status for ${l.name}`}>
                  {LEAD_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
                </SelectBox>
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>
  )
}

function LeadsTab() {
  const { leads } = useAdmin()
  const cars = useCars()
  const [type, setType] = useState('')
  const [status, setStatus] = useState('')
  const [copied, setCopied] = useState(false)
  const list = leads.filter((l) => (!type || l.type === type) && (!status || l.status === status))
  const csv = useMemo(() => {
    // A leading = + - @ would run as a formula in Excel, so it gets a quote mark in front.
    const esc = (s: string) => `"${s.replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""')}"`
    return ['created,type,name,phone,email,city,car,variant,date,slot,message,status', ...list.map((l) => [l.created, l.type, l.name, l.phone, l.email ?? '', l.city ?? '', cars.find((c) => c.slug === l.car)?.name ?? '', l.variant ?? '', l.date ?? '', l.slot ?? '', l.message ?? '', l.status].map((x) => esc(String(x))).join(','))].join('\n')
  }, [list, cars])
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <SelectBox className="!w-48" value={type} onChange={(e) => setType(e.target.value)} aria-label="Lead type">
          <option value="">All types</option>
          {['test-drive', 'quote', 'whatsapp', 'loan', 'callback', 'contact'].map((t) => <option key={t} value={t}>{t.replace('-', ' ')}</option>)}
        </SelectBox>
        <SelectBox className="!w-48" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Lead status">
          <option value="">All statuses</option>
          {LEAD_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
        </SelectBox>
        <Button variant="secondary" className="ml-auto" onPress={async () => {
            try {
              await navigator.clipboard.writeText(csv)
              setCopied(true)
              setTimeout(() => setCopied(false), 1500)
            } catch {
              /* blocked */
            }
          }}>{copied ? 'CSV copied' : 'Copy as CSV'}</Button>
      </div>
      <LeadsTable leads={list} />
    </div>
  )
}

function ComparisonsTab() {
  const { comparisons } = useAdmin()
  const cars = useCars()
  if (!comparisons.length) return <Empty title="No comparison reports yet">People show up here when they download a report from the compare page.</Empty>
  return (
    <TableCard minWidth={760}>
      <thead><tr><th>When</th><th>Person</th><th>Cars compared</th><th>State</th></tr></thead>
      <tbody>
        {comparisons.map((c) => (
          <tr key={c.id}>
            <td className="whitespace-nowrap text-sm text-fg-secondary">{fmtDate(c.created)}</td>
            <td className="text-sm"><b>{c.name}</b><span className="block text-fg-secondary">{c.email}</span></td>
            <td className="text-sm">{c.variants.map((id) => findVariant(cars, id)?.car.name ?? '—').join(' vs ')}</td>
            <td className="text-sm">{c.state || '—'}</td>
          </tr>
        ))}
      </tbody>
    </TableCard>
  )
}

function ReportsTab() {
  const { reports, setReport: act } = useAdmin()
  const cars = useCars()
  if (!reports.length) return <Empty title="No reports yet" />
  return (
    <div>
    <TableCard minWidth={860}>
        <thead><tr><th>Car</th><th>By</th><th className="num">City</th><th className="num">Highway</th><th className="num">Km</th><th>Note</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {reports.map((r) => (
            <tr key={r.id}>
              <td className="font-semibold">{cars.find((c) => c.slug === r.car)?.name ?? r.car}<span className="block text-xs text-fg-secondary">{r.fuel}</span></td>
              <td className="text-sm">{r.name}<span className="block text-xs text-fg-secondary">{fmtDate(r.created)}</span></td>
              <td className="num">{r.city}</td>
              <td className="num">{r.highway}</td>
              <td className="num">{r.kms.toLocaleString('en-IN')}</td>
              <td className="max-w-56 text-sm text-fg-secondary">{r.note || '—'}</td>
              <td><Chip variant="compact" color={TONE[r.status]} className="capitalize">{r.status}</Chip></td>
              <td className="whitespace-nowrap">
                {r.status !== 'approved' && <Button variant="secondary" size="sm" onPress={() => act(r.id, 'approved')}>Approve</Button>}
                {r.status !== 'rejected' && <Button variant="ghost" size="sm" onPress={() => act(r.id, 'rejected')}>Reject</Button>}
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>
      <p className="mt-3 text-sm text-fg-secondary">An approved report shows on the car's page for everyone.</p>
    </div>
  )
}

function NewsEditor({ a, onClose }: { a: Article | null; onClose: () => void }) {
  const cars = useCars()
  const [f, setF] = useState<Article>(() => structuredClone(a ?? { slug: '', title: '', date: new Date().toISOString().slice(0, 10), cat: 'Launch', summary: '', body: [], cars: [], author: 'Motor Cosmo desk' }))
  const [text, setText] = useState(() => bodyToText(f.body))
  const [err, setErr] = useState('')
  const save = () => {
    if (f.title.trim().length < 8) return setErr('Write a headline of at least 8 characters.')
    if (!f.summary.trim()) return setErr('Add a short summary.')
    const slug = f.slug || slugify(f.title).slice(0, 80)
    update((d) => {
      const i = d.news.findIndex((x) => x.slug === (a?.slug ?? slug))
      const item = { ...f, slug, body: textToBody(text) }
      if (i >= 0) d.news[i] = item
      else d.news.unshift(item)
    })
    onClose()
  }
  return (
    <Modal open size="lg" onClose={onClose} title={a ? 'Edit article' : 'New article'}>
      <div className="grid gap-3">
        <TextBox label="Headline" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <div className="grid gap-3 sm:grid-cols-3">
          <SelectBox label="Category" value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value as NewsCat })}>{CATS.map((c) => <option key={c}>{c}</option>)}</SelectBox>
          <TextBox label="Date" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
          <TextBox label="Author" value={f.author} onChange={(e) => setF({ ...f, author: e.target.value })} />
        </div>
        <TextArea label="Summary" value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} />
        <TextArea label="Body (blank line between paragraphs)" value={text} onChange={(e) => setText(e.target.value)} />
        <div role="group" aria-label="Related cars">
          <p className="label">Related cars</p>
          <div className="grid max-h-44 gap-2 overflow-y-auto rounded-control-md border border-line-field p-3 sm:grid-cols-2">
            {cars.map((c) => (
              <Tick key={c.slug} checked={f.cars.includes(c.slug)} onChange={(on) => setF({ ...f, cars: on ? [...f.cars, c.slug] : f.cars.filter((x) => x !== c.slug) })}>
                {brandBySlug(c.brand)?.name} {c.name}
              </Tick>
            ))}
          </div>
        </div>
        {err && <p className="text-sm font-medium text-status-danger-text" role="alert">{err}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onPress={onClose}>Cancel</Button>
          <Button variant="primary" onPress={save}>{a ? 'Save' : 'Publish'}</Button>
        </div>
      </div>
    </Modal>
  )
}

function NewsTab() {
  const news = useDB((d) => d.news)
  const [edit, setEdit] = useState<Article | null | 'new'>(null)
  return (
    <div>
      <div className="flex justify-end"><Button variant="primary" leadingIcon={PlusIcon} onPress={() => setEdit('new')}>New article</Button></div>
      <ul className="mt-4 grid gap-2">
        {[...news].sort((a, b) => b.date.localeCompare(a.date)).map((n) => (
          <li key={n.slug} className="card flex flex-wrap items-center gap-3 p-3">
            <Chip variant="compact" color="blue">{n.cat}</Chip>
            <Link to={`/news/${n.slug}`} className="min-w-0 flex-1 font-semibold hover:text-accent-700">{n.title}</Link>
            <span className="text-sm text-fg-secondary">{fmtDate(n.date)}</span>
            <Button variant="ghost" size="sm" onPress={() => setEdit(n)}>Edit</Button>
            <Button variant="ghost" size="sm" onPress={() => update((d) => void (d.news = d.news.filter((x) => x.slug !== n.slug)))}>Delete</Button>
          </li>
        ))}
      </ul>
      {edit && <NewsEditor a={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
    </div>
  )
}

function UsersTab() {
  const { users } = useAdmin()
  return (
    <TableCard minWidth={860}>
        <thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>City</th><th className="num">Shortlist</th><th className="num">Saved searches</th><th>Joined</th><th>Role</th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td className="font-semibold">{u.name}</td>
              <td className="text-sm">{u.email}</td>
              <td className="text-sm">{u.phone || '—'}</td>
              <td className="text-sm">{u.city || '—'}</td>
              <td className="num">{u.wishlist.length}</td>
              <td className="num">{u.saved.length}</td>
              <td className="text-sm text-fg-secondary">{fmtDate(u.created)}</td>
              <td>
<Chip variant="compact" color={u.role === 'admin' ? 'purple' : 'gray'} className="capitalize">{u.role}</Chip>
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>
  )
}

function SettingsTab() {
  const [confirm, setConfirm] = useState(false)
  return (
    <div className="grid max-w-2xl gap-4">
      <div className="card p-5">
        <h3 className="text-lg font-semibold">Where data is kept</h3>
        <p className="mt-1 text-sm text-fg-secondary">Accounts, enquiries, comparison reports and mileage reports are saved on your server. Admins are set in the server's settings, by Google account.</p>
      </div>
      <div className="card p-5">
        <h3 className="text-lg font-semibold">Undo my edits</h3>
        <p className="mt-1 text-sm text-fg-secondary">Puts the cars, prices and articles in this browser back to what visitors see.</p>
        {confirm ? (
          <div className="mt-3 flex gap-2">
            <Button variant="primary" onPress={() => { resetEdits(); setConfirm(false) }}>Yes, undo them</Button>
            <Button variant="secondary" onPress={() => setConfirm(false)}>Cancel</Button>
          </div>
        ) : (
          <Button variant="secondary" className="mt-3" onPress={() => setConfirm(true)}>Undo my edits</Button>
        )}
      </div>
    </div>
  )
}

export default function Admin() {
  useTitle('Admin panel')
  const user = useUser()
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('tab') || 'dashboard'
  const isAdmin = user?.role === 'admin'
  const [data, setData] = useState<AdminData | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    if (isAdmin) api<AdminData>('GET', '/admin/all').then(setData, (e: Error) => setErr(e.message))
  }, [isAdmin])
  const ctx = useMemo<AdminCtx | null>(() => {
    if (!data) return null
    // The table changes at once; if the server says no, it goes back and says why.
    const send = (path: string, id: string, status: string, next: AdminData) => {
      setData(next)
      setErr('')
      api('PATCH', path, { id, status }).catch((e: Error) => { setData(data); setErr(e.message) })
    }
    return {
      ...data,
      setLead: (id, status) => send('/admin/lead', id, status, { ...data, leads: data.leads.map((l) => (l.id === id ? { ...l, status } : l)) }),
      setReport: (id, status) => send('/admin/mileage', id, status, { ...data, reports: data.reports.map((r) => (r.id === id ? { ...r, status } : r)) }),
    }
  }, [data])
  if (!isAdmin)
    return (
      <div className="wrap py-16">
        <Empty title="Admin access only">
          <p>Sign in with an admin account to manage cars, prices, news and leads.</p>
          <Link to="/login?next=/admin" className="btn-primary mt-4">Sign in as admin</Link>
        </Empty>
      </div>
    )
  return (
    <div className="wrap py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Admin panel</h1>
          <p className="text-fg-secondary">Manage the catalogue, prices, news, leads and owner reports.</p>
        </div>
        <Link to="/" className="btn-ghost">View site</Link>
      </div>
      <Tabs className="mt-6" selectedKey={tab} onSelectionChange={(k) => setSp({ tab: String(k) })}>
        <TabList aria-label="Admin sections" className="overflow-x-auto">
          {TABS.map(([k, l]) => (
            <Tab key={k} id={k}>{l}</Tab>
          ))}
        </TabList>
      </Tabs>
      <div className="mt-6">
        {err && <p className="mb-4 text-sm font-medium text-status-danger-text" role="alert">{err}</p>}
        {!ctx && !err && <Skeleton className="h-64 w-full" />}
        {ctx && <AdminContext value={ctx}><div className="min-w-0">
          {tab === 'dashboard' && <Dashboard />}
          {tab === 'cars' && <><LocalNote /><CarsTab /></>}
          {tab === 'leads' && <LeadsTab />}
          {tab === 'comparisons' && <ComparisonsTab />}
          {tab === 'reports' && <ReportsTab />}
          {tab === 'news' && <><LocalNote /><NewsTab /></>}
          {tab === 'users' && <UsersTab />}
          {tab === 'settings' && <SettingsTab />}
        </div></AdminContext>}
      </div>
    </div>
  )
}
