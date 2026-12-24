import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BRANDS, brandBySlug } from '../data/brands'
import type { CarModel } from '../data/cars'
import { salesFor, SALES_MONTHS, type SalesRow } from '../data/sales'
import { ProgressBar } from '@agenticuix/react'
import { Pill, Segments } from '../components/form'
import CarPic from '../components/CarPic'
import { BrandLogo, Breadcrumb, Faq, TableCard } from '../components/ui'
import { monthLabel, num } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'

type Section = { key: string; title: string; desc: string; filter?: (c: CarModel) => boolean; brands?: boolean; ev?: boolean; least?: boolean; limit?: number }

const SECTIONS: Section[] = [
  { key: 'top-cars', title: 'Top 25 best-selling cars', desc: 'All body types and fuels, ranked by units.', limit: 25 },
  { key: 'brands', title: 'Best-selling brands', desc: 'Total units per brand with market share.', brands: true },
  { key: 'ev', title: 'Best-selling EVs', desc: 'Electric cars only.', filter: (c) => c.fuels.includes('Electric') },
  { key: 'ev-brands', title: 'Top EV brands', desc: 'Electric units per brand.', brands: true, ev: true },
  { key: 'suv', title: 'Top-selling SUVs', desc: 'Compact and full-size SUVs together.', filter: (c) => c.body === 'suv' || c.body === 'compact-suv' },
  { key: 'compact-suv', title: 'Top compact SUVs (under 4 m)', desc: 'Sub-4-metre SUVs.', filter: (c) => c.body === 'compact-suv' },
  { key: 'mid-suv', title: 'Top mid-size SUVs', desc: 'SUVs above 4 metres under ₹30 lakh.', filter: (c) => c.body === 'suv' && c.price[0] < 30 },
  { key: 'hatchback', title: 'Top hatchbacks', desc: 'Hatchbacks only.', filter: (c) => c.body === 'hatchback' },
  { key: 'sedan', title: 'Top-selling sedans', desc: 'Sedans only.', filter: (c) => c.body === 'sedan' },
  { key: 'mpv', title: 'Top MPVs & 7-seaters', desc: 'Seven seats or more.', filter: (c) => c.seats >= 7 },
  { key: 'least', title: 'Least-selling cars', desc: 'The lowest volumes last month.', least: true, limit: 15 },
]

const yoy = (r: { units: number; lastYear: number }) => (r.lastYear ? ((r.units - r.lastYear) / r.lastYear) * 100 : null)

function Yoy({ v }: { v: number | null }) {
  if (v === null) return <span className="text-fg-secondary">New</span>
  return <span className={`font-semibold tabular-nums ${v >= 0 ? 'text-status-success-text' : 'text-status-danger-text'}`}>{v >= 0 ? '+' : '−'}{Math.abs(v).toFixed(1)}%</span>
}

function RowPic({ slug }: { slug: string }) {
  const car = useCars().find((c) => c.slug === slug)
  return car ? <CarPic car={car} className="h-11 w-[70px] shrink-0 max-sm:hidden" sizes="70px" /> : null
}

export default function SalesReport() {
  const cars = useCars()
  const [sp, setSp] = useSearchParams()
  const month = SALES_MONTHS.includes(sp.get('m') || '') ? sp.get('m')! : SALES_MONTHS[0]
  const sec = SECTIONS.find((s) => s.key === sp.get('s')) ?? SECTIONS[0]
  useTitle(`Car sales report ${monthLabel(month)}`)
  const rows = useMemo(() => salesFor(cars, month), [cars, month])
  const bySlug = useMemo(() => new Map(cars.map((c) => [c.slug, c])), [cars])
  const total = rows.reduce((a, r) => a + r.units, 0)
  const totalLy = rows.reduce((a, r) => a + r.lastYear, 0)

  const brandRows = (ev: boolean) =>
    BRANDS.map((b) => {
      const list = rows.filter((r) => bySlug.get(r.slug)?.brand === b.slug && (!ev || bySlug.get(r.slug)?.fuels.includes('Electric')))
      return { slug: b.slug, units: list.reduce((a, r) => a + r.units, 0), lastYear: list.reduce((a, r) => a + r.lastYear, 0) }
    })
      .filter((r) => r.units > 0)
      .sort((a, b) => b.units - a.units)

  const allBrands = brandRows(false)
  const topCar = bySlug.get(rows[0]?.slug)
  const topBrand = allBrands[0]

  let table: SalesRow[] = []
  if (!sec.brands) {
    table = rows.filter((r) => !sec.filter || sec.filter(bySlug.get(r.slug)!))
    if (sec.least) table = [...table].sort((a, b) => a.units - b.units)
    if (sec.limit) table = table.slice(0, sec.limit)
  }
  const bTable = sec.brands ? brandRows(!!sec.ev) : []
  const segTotal = (sec.brands ? bTable : table).reduce((a, r) => a + r.units, 0)
  const max = Math.max(1, ...(sec.brands ? bTable : table).map((r) => r.units))
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp)
    n.set(k, v)
    setSp(n, { replace: true })
  }
  const nameOf = (s: string) => {
    const c = bySlug.get(s)
    return c ? `${brandBySlug(c.brand)?.name} ${c.name}` : s
  }

  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Sales report']]} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Car sales report: {monthLabel(month)}</h1>
          <p className="mt-2 text-fg-secondary">Model-wise and brand-wise rankings with year-on-year change.</p>
        </div>
        <Segments label="Month" value={month} onChange={(m) => set('m', m)} options={SALES_MONTHS.map((m) => [m, monthLabel(m)])} />
      </div>

      <dl className="mt-6 grid gap-3 md:grid-cols-3">
        <div className="card p-5">
          <dt className="text-sm text-fg-secondary">Total sales (models we track)</dt>
          <dd className="mt-1 text-3xl font-semibold tabular-nums">{num(total)}</dd>
          <dd className="text-sm"><Yoy v={totalLy ? ((total - totalLy) / totalLy) * 100 : null} /> <span className="text-fg-secondary">vs last year</span></dd>
        </div>
        <div className="card p-5">
          <dt className="text-sm text-fg-secondary">No. 1 car</dt>
          <dd className="mt-1 text-xl font-semibold">{topCar ? <Link to={`/car/${topCar.slug}`} className="hover:text-accent-700">{nameOf(topCar.slug)}</Link> : '—'}</dd>
          <dd className="text-sm text-fg-secondary tabular-nums">{num(rows[0]?.units ?? 0)} units</dd>
        </div>
        <div className="card p-5">
          <dt className="text-sm text-fg-secondary">No. 1 brand</dt>
          <dd className="mt-1 text-xl font-semibold">{brandBySlug(topBrand?.slug ?? '')?.name}</dd>
          <dd className="text-sm text-fg-secondary tabular-nums">{num(topBrand?.units ?? 0)} units, {((topBrand?.units ?? 0) / Math.max(total, 1) * 100).toFixed(1)}% share</dd>
        </div>
      </dl>
      <p className="mt-3 rounded-tile bg-status-warning p-4 text-sm font-medium text-status-warning-text">Sample figures, not real sales. They show how this report will look once monthly registration data is added.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <nav className="flex flex-wrap content-start gap-2 lg:flex-col" aria-label="Report sections">
          {SECTIONS.map((x) => (
            <Pill key={x.key} on={x.key === sec.key} onClick={() => set('s', x.key)} className="lg:w-full lg:justify-start">{x.title}</Pill>
          ))}
        </nav>
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold">{sec.title}</h2>
          <p className="text-fg-secondary">{sec.desc}</p>
          <TableCard className="mt-4">
              <thead>
                <tr>
                  <th className="w-12">#</th>
                  <th>{sec.brands ? 'Brand' : 'Model'}</th>
                  <th className="max-sm:hidden">Share of segment</th>
                  <th className="num">{monthLabel(month).split(' ')[0]}</th>
                  <th className="num">Last year</th>
                  <th className="num">YoY</th>
                </tr>
              </thead>
              <tbody>
                {(sec.brands ? bTable : table).map((r, i) => (
                  <tr key={r.slug}>
                    <td className="font-semibold text-fg-secondary">{i + 1}</td>
                    <td className="font-semibold">
                      <Link to={sec.brands ? `/brand/${r.slug}` : `/car/${r.slug}`} className="flex items-center gap-3 transition-colors duration-200 hover:text-accent-700">
                        {sec.brands ? <BrandLogo slug={r.slug} size={40} /> : <RowPic slug={r.slug} />}
                        {sec.brands ? brandBySlug(r.slug)?.name : nameOf(r.slug)}
                      </Link>
                    </td>
                    <td className="max-sm:hidden">
                      <div className="flex items-center gap-2">
                        <div className="w-32"><ProgressBar aria-label="Share" value={(r.units / max) * 100} size="sm" /></div>
                        <span className="text-xs text-fg-secondary tabular-nums">{((r.units / Math.max(segTotal, 1)) * 100).toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="num font-semibold">{num(r.units)}</td>
                    <td className="num text-fg-secondary">{r.lastYear ? num(r.lastYear) : '—'}</td>
                    <td className="num"><Yoy v={yoy(r)} /></td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="h-sec mb-4">Quick answers</h2>
        <Faq
          items={[
            [`Which were the top 3 cars in ${monthLabel(month)}?`, rows.slice(0, 3).map((r, i) => `${i + 1}. ${nameOf(r.slug)} (${num(r.units)})`).join(', ')],
            [`Which were the top 5 cars?`, rows.slice(0, 5).map((r, i) => `${i + 1}. ${nameOf(r.slug)}`).join(', ')],
            [`Which were the top 10 cars?`, rows.slice(0, 10).map((r, i) => `${i + 1}. ${nameOf(r.slug)}`).join(', ')],
            [`Which were the top 5 brands?`, allBrands.slice(0, 5).map((r, i) => `${i + 1}. ${brandBySlug(r.slug)?.name} (${num(r.units)})`).join(', ')],
            ['Which EV brand sold the most?', (() => { const e = brandRows(true)[0]; return e ? `${brandBySlug(e.slug)?.name} with ${num(e.units)} electric units.` : 'No EV sales recorded.' })()],
            ['Where does this data come from?', 'In production, brand totals use VAHAN registration data and model figures use factory dispatches. Some model figures combine petrol, diesel, CNG and electric versions. This prototype uses generated demo figures.'],
          ]}
        />
      </section>
    </div>
  )
}
