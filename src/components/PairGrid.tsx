import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@agenticuix/react'
import { pairSlug } from '../data/pairs'
import { lakh } from '../lib/format'
import { useCars } from '../lib/hooks'
import CarPic from './CarPic'

/** Two cars face to face, one card per matchup. Shows `first` cards, the rest on request. */
export default function PairGrid({ pairs, first = 6, more = false }: { pairs: [string, string][]; first?: number; more?: boolean }) {
  const cars = useCars()
  const [all, setAll] = useState(false)
  const list = pairs.flatMap(([a, b]) => {
    const A = cars.find((c) => c.slug === a)
    const B = cars.find((c) => c.slug === b)
    return A && B ? [[A, B] as const] : []
  })
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(all ? list : list.slice(0, first)).map(([A, B]) => (
          <Link key={A.slug + B.slug} to={`/compare/${pairSlug(A.slug, B.slug)}`} className="card-link group p-1.5">
            <div className="well relative grid grid-cols-2 rounded-tile">
              <CarPic car={A} bare className="aspect-[5/4] w-full" />
              <CarPic car={B} bare className="aspect-[5/4] w-full" />
              <span className="absolute left-1/2 top-3 grid h-7 -translate-x-1/2 place-items-center rounded-control-xs bg-navy px-2 text-xs font-semibold text-white">vs</span>
            </div>
            <div className="grid grid-cols-2 gap-3 px-3 pb-3 pt-3">
              {[A, B].map((c) => (
                <div key={c.slug} className="min-w-0">
                  <p className="truncate font-semibold transition-colors duration-200 group-hover:text-accent-700" title={c.name}>{c.name}</p>
                  <p className="truncate text-sm text-fg-secondary tabular-nums">from {lakh(c.price[0])}</p>
                </div>
              ))}
            </div>
          </Link>
        ))}
      </div>
      {more && !all && list.length > first && (
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" onPress={() => setAll(true)}>{`Show all ${list.length} comparisons`}</Button>
        </div>
      )}
    </>
  )
}
