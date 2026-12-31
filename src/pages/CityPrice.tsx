import { Link, useParams } from 'react-router-dom'
import { brandBySlug } from '../data/brands'
import { CITIES, stateByCode } from '../data/states'
import { ArrowRightIcon } from '@agenticuix/react'
import CarPic from '../components/CarPic'
import CityLinks from '../components/CityLinks'
import { Breadcrumb, Faq, TableCard } from '../components/ui'
import { evTax, onRoad } from '../lib/calc'
import { inr, lakh } from '../lib/format'
import { variants, useCar, useTitle } from '../lib/hooks'
import NotFound from './NotFound'

export default function CityPrice() {
  const { slug, city } = useParams()
  const car = useCar(slug)
  const c = CITIES.find((x) => x.slug === city)
  const b = car ? brandBySlug(car.brand) : undefined
  useTitle(car && c ? `${b?.name} ${car.name} on-road price in ${c.name}` : 'Not found')
  if (!car || !c || !b) return <NotFound />
  const st = stateByCode(c.state)
  const rows = variants(car).map((v) => ({ v, o: onRoad(v.price, v.fuel, c.state) }))
  const lo = rows.reduce((a, r) => (r.o.total < a.o.total ? r : a), rows[0])
  const hi = rows.reduce((a, r) => (r.o.total > a.o.total ? r : a), rows[0])
  const ev = rows.some((r) => r.v.fuel === 'Electric') ? evTax(st) : null
  const slabs = `${st.slabs.join('% / ')}% by price slab${st.dieselAdd ? `, +${st.dieselAdd}% for diesel` : ''}`
  const evRule = ev?.rule && `for electric cars: ${ev.rule}${ev.until ? `, until ${ev.until}` : ''}`
  const rule = !evRule ? slabs : rows.every((r) => r.v.fuel === 'Electric') ? evRule : `${slabs}; ${evRule}`
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], [b.name, `/brand/${b.slug}`], [car.name, `/car/${car.slug}`], [`Price in ${c.name}`]]} />
      <div className="grid items-center gap-6 md:grid-cols-[1fr_340px]">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">{b.name} {car.name} price in {c.name}</h1>
          {rows.length > 0 && (
            <p className="mt-3 max-w-2xl text-lg text-fg-secondary">
              On-road from <b className="font-semibold text-fg tabular-nums">{inr(lo.o.total)}</b> to <b className="font-semibold text-fg tabular-nums">{inr(hi.o.total)}</b> across {rows.length} variants, with {st.name} road tax, registration, insurance and other charges.
            </p>
          )}
          <Link to={`/car/${car.slug}`} className="btn-ghost mt-5 text-sm">
            See variants, features and mileage
            <ArrowRightIcon className="size-4" aria-hidden />
          </Link>
        </div>
        <CarPic car={car} bare className="aspect-[16/9] w-full" sizes="340px" />
      </div>

      <TableCard className="mt-6">
        <thead>
          <tr>
            <th>Variant</th>
            <th className="num max-md:hidden">Ex-showroom</th>
            <th className="num max-md:hidden">Road tax</th>
            <th className="num max-md:hidden">Insurance</th>
            <th className="num max-md:hidden">Other charges</th>
            <th className="num">On-road in {c.name}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ v, o }) => (
            <tr key={v.id}>
              <td className="font-semibold">{v.name}</td>
              <td className="num max-md:hidden">{inr(o.ex)}</td>
              <td className="num max-md:hidden">{inr(o.roadTax)}</td>
              <td className="num max-md:hidden">{inr(o.insurance)}</td>
              <td className="num max-md:hidden">{inr(o.reg + o.tcs + o.fastag + o.local)}</td>
              <td className="num font-semibold">
                {inr(o.total)}
                <span className="block text-xs font-normal text-fg-secondary md:hidden">{inr(o.ex)} ex-showroom</span>
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>
      <p className="mt-3 max-w-3xl text-sm text-fg-secondary">
        How we calculate: ex-showroom price plus {st.name} road tax ({rule}), registration and HSRP, a first-year insurance estimate, TCS above ₹10 lakh and FASTag. {ev?.ask && `${ev.ask} `}These are estimates: confirm with your dealer.
      </p>

      <section className="mt-12">
        <h2 className="mb-4 text-2xl font-semibold">{car.name} price in other cities</h2>
        <CityLinks car={car} skip={c.slug} />
      </section>

      {rows.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-semibold">FAQs</h2>
          <Faq
            items={[
              [`What is the on-road price of the ${car.name} in ${c.name}?`, `From ${inr(lo.o.total)} for the ${lo.v.name} to ${inr(hi.o.total)} for the ${hi.v.name}.`],
              [`Which is the cheapest ${car.name} variant in ${c.name}?`, `The ${lo.v.name}, at ${lakh(lo.v.price)} ex-showroom and ${inr(lo.o.total)} on-road.`],
              ['What does the on-road price include?', `Ex-showroom price, road tax, registration and number plate, insurance, FASTag${lo.o.tcs || hi.o.tcs ? ', TCS on cars above ₹10 lakh' : ''}${st.local ? ` and ${st.local.label.toLowerCase()}` : ''}. Accessories and extended warranty are extra.`],
            ]}
          />
        </section>
      )}
    </div>
  )
}
