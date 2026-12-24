import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BRANDS, brandBySlug, type BrandTier } from '../data/brands'
import { BODY_LABEL, type Fuel } from '../data/cars'
import { Reads } from '../components/Articles'
import CarPic from '../components/CarPic'
import { claimedSpan } from '../lib/specs'
import { Pill, SelectBox } from '../components/form'
import { BrandLogo, Breadcrumb, CarCard, Empty, Faq, TableCard } from '../components/ui'
import { lakh, priceRange } from '../lib/format'
import { useCars, useTitle } from '../lib/hooks'
import { mcoScore } from '../lib/score'
import { brandAnswer } from '../lib/seo'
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
      <p className="mt-2 text-fg-secondary">{BRANDS.length} brands, {cars.length} models. Starting prices are indicative ex-showroom.</p>
      {TIERS.map(([tier, label]) => (
        <section key={tier} className="mt-10">
          <h2 className="mb-4 text-2xl font-semibold">{label}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BRANDS.filter((b) => b.tier === tier).map((b) => {
              const list = cars.filter((c) => c.brand === b.slug)
              const liveList = list.filter((c) => c.status !== 'upcoming')
              return (
                <Link key={b.slug} to={`/brand/${b.slug}`} className="card-link group flex items-center gap-4 p-4">
                  <BrandLogo slug={b.slug} size={76} />
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold transition-colors duration-200 group-hover:text-accent-700">{b.name}</p>
                    <p className="text-sm font-medium text-fg tabular-nums">{liveList.length ? `From ${lakh(Math.min(...liveList.map((c) => c.price[0])))}` : 'Coming soon'}</p>
                    <p className="text-sm text-fg-secondary">{list.length} {list.length === 1 ? 'model' : 'models'}</p>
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
      return sort === 'price' ? x.price[0] - y.price[0] : sort === 'new' ? y.launched.localeCompare(x.launched) : mcoScore(y) - mcoScore(x)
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
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <BrandLogo slug={b.slug} size={88} />
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-semibold sm:text-4xl">{b.name} cars</h1>
          <p className="mt-1 max-w-3xl text-fg-secondary">{b.about} {brandAnswer(b, all)}</p>
        </div>
      </div>
      <dl className="card mt-6 grid grid-cols-2 md:grid-cols-4 md:divide-x md:divide-line">
        {[
          ['Models', String(all.length)],
          ['Price range', liveList.length ? `${lakh(cheapest.price[0])} – ${lakh(priciest.price[1]).replace('₹', '')}` : 'TBA'],
          ['Fuel options', fuels.join(', ')],
          ['Origin', b.country],
        ].map(([k, v]) => (
          <div key={k} className="p-5">
            <dt className="text-sm text-fg-secondary">{k}</dt>
            <dd className="mt-1 text-lg font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">{list.length} {list.length === 1 ? 'model' : 'models'}</h2>
        <div className="flex flex-wrap items-center gap-2">
          {fuels.length > 1 && (
            <>
              <Pill on={!fuel} onClick={() => setFuel('')}>All fuels</Pill>
              {fuels.map((f) => (
                <Pill key={f} on={fuel === f} onClick={() => setFuel(f)}>{f}</Pill>
              ))}
            </>
          )}
          <SelectBox size="sm" className="!w-48" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort models">
            <option value="price">Price: low to high</option>
            <option value="popular">Highest score</option>
            <option value="new">Newest first</option>
          </SelectBox>
        </div>
      </div>
      <p className="mt-2 text-sm text-fg-secondary">Prices are indicative ex-showroom, Delhi, for the base variant.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((c) => (
          <CarCard key={c.slug} car={c} />
        ))}
      </div>
      {!list.length && <Empty title="No models with this fuel" />}

      {liveList.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-semibold">{b.name} price list</h2>
          <TableCard minWidth={760}>
            <thead>
              <tr>
                <th className="w-[34%]">Model</th>
                <th>Body type</th>
                <th>Fuel</th>
                <th className="num">Claimed mileage</th>
                <th className="num">Ex-showroom price</th>
              </tr>
            </thead>
            <tbody>
              {liveList.map((c) => (
                <tr key={c.slug}>
                  <td>
                    <Link to={`/car/${c.slug}`} className="group flex items-center gap-3">
                      <CarPic car={c} className="h-14 w-[88px] shrink-0" sizes="96px" />
                      <span className="font-semibold transition-colors duration-200 group-hover:text-accent-700">{c.name}</span>
                    </Link>
                  </td>
                  <td>{BODY_LABEL[c.body]}</td>
                  <td>{c.fuels.join(', ')}</td>
                  <td className="num">
                    {c.fuels.map((f) => (
                      <span key={f} className="block">{claimedSpan(c, f)}</span>
                    ))}
                  </td>
                  <td className="num font-semibold">{priceRange(c.price)}</td>
                </tr>
              ))}
            </tbody>
          </TableCard>
        </section>
      )}

      {liveList.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-semibold">{b.name} FAQs</h2>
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
      <Reads title={`${b.name} news and guides`} want={{ brand: b.slug }} />
    </div>
  )
}
