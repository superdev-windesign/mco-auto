import { Link, useParams } from 'react-router-dom'
import { brandBySlug } from '../data/brands'
import { CITIES, stateByCode } from '../data/states'
import { Breadcrumb, Faq } from '../components/ui'
import { onRoad } from '../lib/calc'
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
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], [b.name, `/brand/${b.slug}`], [car.name, `/car/${car.slug}`], [`Price in ${c.name}`]]} />
      <h1 className="text-3xl font-semibold sm:text-4xl">{b.name} {car.name} price in {c.name}</h1>
      {rows.length > 0 && (
        <p className="mt-2 max-w-3xl text-fg-secondary">
          The {car.name} costs between <b className="text-ink">{inr(lo.o.total)}</b> and <b className="text-ink">{inr(hi.o.total)}</b> on-road in {c.name} across {rows.length} variants, including {st.name} road tax, registration, insurance and other charges.
        </p>
      )}
      <Link to={`/car/${car.slug}`} className="link mt-2 inline-block">See full {car.name} details: variants, features and mileage →</Link>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
        <table className="tbl">
          <thead>
            <tr>
              <th>Variant</th>
              <th className="num">Ex-showroom</th>
              <th className="num">RTO</th>
              <th className="num">Insurance</th>
              <th className="num">Other</th>
              <th className="num">On-road {c.name}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ v, o }) => (
              <tr key={v.id}>
                <td className="font-semibold">{v.name}</td>
                <td className="num">{inr(o.ex)}</td>
                <td className="num">{inr(o.roadTax)}</td>
                <td className="num">{inr(o.insurance)}</td>
                <td className="num">{inr(o.reg + o.tcs + o.fastag + o.local)}</td>
                <td className="num font-bold text-brand">{inr(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 max-w-3xl text-sm text-fg-secondary">
        How we calculate: ex-showroom price plus {st.name} road tax ({st.slabs.join('% / ')}% by price slab{st.dieselAdd ? `, +${st.dieselAdd}% for diesel` : ''}{st.evRate === 0 ? ', EVs exempt' : ''}), registration and HSRP, a first-year insurance estimate, TCS above ₹10 lakh and FASTag. These are estimates: confirm with your dealer.
      </p>

      <section className="mt-10">
        <h2 className="mb-3 text-2xl font-semibold">{car.name} price in other cities</h2>
        <div className="flex flex-wrap gap-2">
          {CITIES.filter((x) => x.slug !== c.slug).map((x) => (
            <Link key={x.slug} to={`/car/${car.slug}/price-in/${x.slug}`} className="chip">{x.name}</Link>
          ))}
        </div>
      </section>

      {rows.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-2xl font-semibold">FAQs</h2>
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
