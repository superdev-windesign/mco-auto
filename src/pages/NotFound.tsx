import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import CarPic from '../components/CarPic'
import { track } from '../lib/analytics'
import { useCar, useTitle } from '../lib/hooks'

export default function NotFound() {
  useTitle('Page not found')
  useEffect(() => track('page_not_found'), [])
  const car = useCar('maruti-swift')
  return (
    <div className="wrap grid place-items-center py-16 text-center">
      {car && <CarPic car={car} bare eager className="h-44 w-72" sizes="288px" />}
      <h1 className="mt-4 text-3xl font-semibold">Wrong turn</h1>
      <p className="mt-2 text-fg-secondary">We couldn't find that page. It may have moved, or the car may no longer be listed.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/" className="btn-primary">Go home</Link>
        <Link to="/cars" className="btn-ghost">Browse cars</Link>
      </div>
    </div>
  )
}
