import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Chip, type ChipColor } from '@agenticuix/react'
import { Reads } from '../components/Articles'
import CarPic from '../components/CarPic'
import { Pill, SelectBox } from '../components/form'
import { Breadcrumb, Empty, TableCard } from '../components/ui'
import { brandBySlug, BRANDS } from '../data/brands'
import { fmtDate, monthLabel, priceRange } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'
import { useDB, type PriceChange } from '../lib/store'

const KIND: Record<PriceChange['kind'], [string, ChipColor]> = {
  PRICE: ['Price', 'blue'],
  LAUNCH: ['Launch', 'lime'],
  FACELIFT: ['Facelift', 'purple'],
  DISCONTINUED: ['Discontinued', 'gray'],
}
/** A full date, or just the month when that is all the maker gave. */
const day = (d: string) => (d.length > 7 ? fmtDate(d) : monthLabel(d))

export default function PriceChanges() {
  useTitle('Car price changes')
  const changes = useDB((d) => d.priceLog)
  const cars = useCars()
  // Launches come from the catalogue itself; price changes are logged when a price is edited.
  const log = useMemo<PriceChange[]>(() => {
    const logged = new Set(changes.filter((x) => x.kind === 'LAUNCH').map((x) => x.car))
    const since = `${new Date().getFullYear() - 1}-01`
    const launches = cars.filter((c) => c.status !== 'upcoming' && c.launched >= since && !logged.has(c.slug))
    return [...changes, ...launches.map((c) => ({ id: `launch-${c.slug}`, car: c.slug, from: [0, 0] as [number, number], to: c.price, date: c.launched, kind: 'LAUNCH' as const }))]
  }, [changes, cars])
  const [kind, setKind] = useState<PriceChange['kind'] | ''>('')
  const [brand, setBrand] = useState('')
  const list = useMemo(
    () => [...log].sort((a, b) => b.date.localeCompare(a.date)).filter((p) => (!kind || p.kind === kind) && (!brand || p.car.startsWith(brand) || cars.find((c) => c.slug === p.car)?.brand === brand)),
    [log, kind, brand, cars],
  )
  const byMonth = list.reduce<Record<string, PriceChange[]>>((acc, p) => ((acc[p.date.slice(0, 7)] ||= []).push(p), acc), {})
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['News', '/news'], ['Price changes']]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">Price changes</h1>
      <p className="mt-2 text-fg-secondary">New launches with today's prices, and every price change we log from now on. Shortlist a car to get an alert when its price drops.</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {(['', 'PRICE', 'LAUNCH', 'FACELIFT', 'DISCONTINUED'] as const).map((k) => (
          <Pill key={k} on={kind === k} onClick={() => setKind(k)}>{k ? k[0] + k.slice(1).toLowerCase() : 'All'}</Pill>
        ))}
        <SelectBox size="sm" className="!w-48" value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Filter by brand">
          <option value="">All brands</option>
          {BRANDS.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
        </SelectBox>
      </div>
      {!list.length && <div className="mt-6"><Empty title="No price changes match" /></div>}
      {Object.entries(byMonth).map(([m, items]) => (
        <section key={m} className="mt-8">
          <h2 className="mb-3 text-xl font-semibold">{monthLabel(m)}</h2>
          <TableCard>
            <thead>
              <tr>
                <th>Car</th>
                <th className="max-sm:hidden">Date</th>
                <th className="max-sm:hidden">Change</th>
                <th className="num max-md:hidden">Old price</th>
                <th className="num">New price</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => {
                const c = cars.find((x) => x.slug === p.car)
                const moved = p.kind === 'PRICE' || p.kind === 'FACELIFT'
                const down = moved && p.to[0] + p.to[1] < p.from[0] + p.from[1]
                const chips = (
                  <>
                    <Chip variant="compact" color={KIND[p.kind][1]}>{KIND[p.kind][0]}</Chip>
                    {moved && <Chip variant="compact" color={down ? 'lime' : 'rose'}>{down ? 'Cheaper' : 'Costlier'}</Chip>}
                  </>
                )
                return (
                  <tr key={p.id}>
                    <td className="font-semibold">
                      {c ? (
                        <Link to={`/car/${c.slug}`} className="flex items-center gap-3 transition-colors duration-200 hover:text-accent-700">
                          <CarPic car={c} className="h-12 w-[76px] shrink-0 max-sm:h-10 max-sm:w-16" sizes="80px" />
                          <span>
                            {brandBySlug(c.brand)?.name} {c.name}
                            <span className="mt-0.5 block text-xs font-normal text-fg-secondary sm:hidden">{day(p.date)}</span>
                          </span>
                        </Link>
                      ) : (
                        p.car
                      )}
                    </td>
                    <td className="whitespace-nowrap max-sm:hidden">{day(p.date)}</td>
                    <td className="max-sm:hidden">
                      <span className="flex flex-wrap items-center gap-1.5">{chips}</span>
                    </td>
                    <td className="num max-md:hidden">{moved ? priceRange(p.from) : '—'}</td>
                    <td className="num font-semibold max-sm:whitespace-normal">
                      {p.kind === 'DISCONTINUED' ? <span className="max-sm:hidden">—</span> : priceRange(p.to)}
                      <span className="mt-1 flex flex-wrap justify-end gap-1 sm:hidden">{chips}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </TableCard>
        </section>
      ))}
      <Reads title="Price news" want={{ cats: ['Price update'], section: 'news' }} />
    </div>
  )
}
