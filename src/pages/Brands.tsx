import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BRANDS, brandBySlug, type BrandTier } from '../data/brands'
import { BODY_LABEL, FUEL_UNIT, type Fuel } from '../data/cars'
import { BrandBadge, Breadcrumb, CarCard, Empty, Faq } from '../components/ui'
import { lakh, priceRange } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'
import NotFound from './NotFound'

const TIERS: [BrandTier, string][] = [
  ['mass', 'Mass market'],
  ['premium', 'Premium'],
  ['luxury', 'Luxury'],
  ['super', 'Sports & supercars'],
]

export function BrandsPage() {
  useTitle('All car brands')
  const cars = useCars()
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Brands']]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">All car brands in India</h1>
      <p className="mt-1 text-fg-secondary">{BRANDS.length} brands, {cars.length} models. Starting prices are indicative ex-showroom.</p>
      {TIERS.map(([tier, label]) => (
        <section key={tier} className="mt-8">
          <h2 className="mb-3 text-xl font-semibold">{label}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {BRANDS.filter((b) => b.tier === tier).map((b) => {
              const list = cars.filter((c) => c.brand === b.slug)
              const liveList = list.filter((c) => c.status !== 'upcoming')
              return (
                <Link key={b.slug} to={`/brand/${b.slug}`} className="card flex gap-4 p-4 transition hover:border-ink">
                  <BrandBadge slug={b.slug} size={52} />
                  <div className="min-w-0">
                    <p className="text-lg font-bold">{b.name}</p>
                    <p className="text-sm text-fg-secondary">
                      {list.length} models · {liveList.length ? `from ${lakh(Math.min(...liveList.map((c) => c.price[0])))}` : 'coming soon'}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-2">{b.about}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

export function BrandPage() {
  const { slug = '' } = useParams()
  const b = brandBySlug(slug)
  const cars = useCars()
  const [fuel, setFuel] = useState<Fuel | ''>('')
  const [sort, setSort] = useState('price')
  useTitle(b ? `${b.name} cars: price list, mileage and variants` : 'Brand not found')
  const all = useMemo(() => cars.filter((c) => c.brand === slug), [cars, slug])
  const list = useMemo(() => {
    let l = all.filter((c) => !fuel || c.fuels.includes(fuel))
    l = [...l].sort((x, y) => {
      if (x.status === 'upcoming' && y.status !== 'upcoming') return 1
      if (y.status === 'upcoming' && x.status !== 'upcoming') return -1
      return sort === 'price' ? x.price[0] - y.price[0] : sort === 'new' ? y.launched.localeCompare(x.launched) : (y.owner?.reports ?? 0) - (x.owner?.reports ?? 0)
    })
    return l
  }, [all, fuel, sort])
  if (!b) return <NotFound />
  const fuels = [...new Set(all.flatMap((c) => c.fuels))]
  const liveList = all.filter((c) => c.status !== 'upcoming')
  const cheapest = liveList.slice().sort((x, y) => x.price[0] - y.price[0])[0]
  const priciest = liveList.slice().sort((x, y) => y.price[1] - x.price[1])[0]
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Brands', '/brands'], [b.name]]} />
      <div className="flex flex-wrap items-center gap-4">
        <BrandBadge slug={b.slug} size={64} />
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-semibold sm:text-4xl">{b.name} cars</h1>
          <p className="mt-1 max-w-3xl text-fg-secondary">{b.about}</p>
        </div>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['Models', String(all.length)],
          ['Price range', liveList.length ? `${lakh(cheapest.price[0])} – ${lakh(priciest.price[1]).replace('₹', '')}` : 'TBA'],
          ['Fuel options', fuels.join(', ')],
          ['Origin', b.country],
        ].map(([k, v]) => (
          <div key={k} className="card p-4">
            <dt className="text-sm text-fg-secondary">{k}</dt>
            <dd className="mt-1 font-bold">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">{list.length} models, onwards prices</h2>
        <div className="flex flex-wrap gap-2">
          <button className={`chip ${!fuel ? 'chip-on' : ''}`} onClick={() => setFuel('')}>All</button>
          {fuels.map((f) => (
            <button key={f} className={`chip ${fuel === f ? 'chip-on' : ''}`} onClick={() => setFuel(f)}>{f}</button>
          ))}
          <select className="input !min-h-9 !w-auto text-sm" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort models">
            <option value="price">Price: low to high</option>
            <option value="popular">Most popular</option>
            <option value="new">Newest</option>
          </select>
        </div>
      </div>
      <p className="mt-2 text-sm text-fg-secondary">Prices are indicative ex-showroom, Delhi. "Onwards" means the base variant. NEW marks launches in the last few weeks.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((c) => (
          <CarCard key={c.slug} car={c} />
        ))}
      </div>
      {!list.length && <Empty title="No models with this fuel" />}

      {liveList.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-2xl font-semibold">{b.name} price list</h2>
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Body</th>
                  <th>Fuel</th>
                  <th className="num">Claimed mileage</th>
                  <th className="num">Ex-showroom</th>
                </tr>
              </thead>
              <tbody>
                {liveList.map((c) => (
                  <tr key={c.slug}>
                    <td><Link to={`/car/${c.slug}`} className="link">{b.name} {c.name}</Link></td>
                    <td>{BODY_LABEL[c.body]}</td>
                    <td>{c.fuels.join(', ')}</td>
                    <td className="num">{c.fuels.map((f) => `${c.mileage[f]} ${FUEL_UNIT[f]}`).join(' / ')}</td>
                    <td className="num font-semibold">{priceRange(c.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {liveList.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-2xl font-semibold">{b.name} FAQs</h2>
          <Faq
            items={[
              [`Which is the cheapest ${b.name} car?`, `The ${b.name} ${cheapest.name} is the most affordable, starting at ${lakh(cheapest.price[0])} ex-showroom.`],
              [`Which is the most expensive ${b.name} car?`, `The ${b.name} ${priciest.name} tops the range at up to ${lakh(priciest.price[1])} ex-showroom.`],
              [`Does ${b.name} sell electric cars in India?`, all.some((c) => c.fuels.includes('Electric')) ? `Yes: ${all.filter((c) => c.fuels.includes('Electric')).map((c) => c.name).join(', ')}.` : `Not at the moment. Check the upcoming list for planned launches.`],
              [`How many ${b.name} models are on sale?`, `${liveList.length} models are on sale and ${all.length - liveList.length} are upcoming.`],
            ]}
          />
        </section>
      )}
    </div>
  )
}
