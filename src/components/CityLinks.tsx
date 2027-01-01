import { Link } from 'react-router-dom'
import { ChevronRightIcon } from '@agenticuix/react'
import type { CarModel } from '../data/cars'
import { CITIES } from '../data/states'
import { onRoad } from '../lib/calc'
import { lakh } from '../lib/format'
import { variants } from '../lib/hooks'
import { hasCityPages } from '../lib/seo'

/** Cities in even columns: name on the left, that city's starting on-road price on the right. */
export default function CityLinks({ car, skip, cols = 'sm:grid-cols-2 lg:grid-cols-4' }: { car: CarModel; skip?: string; cols?: string }) {
  const base = variants(car)[0]
  return (
    <ul className={`grid grid-cols-1 gap-2 ${cols}`}>
      {CITIES.filter((c) => c.slug !== skip).map((c) => (
        <li key={c.slug}>
          <Link
            to={`/car/${car.slug}/price-in/${c.slug}`}
            rel={hasCityPages(car) ? undefined : 'nofollow'}
            className="group flex min-h-12 items-center gap-2 rounded-control-md border border-line bg-surface px-3.5 transition-[border-color,background-color] duration-200 hover:border-accent-600 hover:bg-accent-50"
          >
            <span className="min-w-0 flex-1 truncate font-medium">{c.name}</span>
            {base && <span className="shrink-0 text-sm text-fg-secondary tabular-nums">{lakh(onRoad(base.price, base.fuel, c.state).total / 100000)}</span>}
            <ChevronRightIcon className="size-4 shrink-0 text-fg-tertiary transition-colors duration-200 group-hover:text-accent-700" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}
