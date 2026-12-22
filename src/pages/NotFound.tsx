import { Link } from 'react-router-dom'
import { useTitle } from '../lib/hooks'

export default function NotFound() {
  useTitle('Page not found')
  return (
    <div className="wrap grid place-items-center py-16 text-center">
      <img src="/cars/maruti-swift/cutout-640.webp" alt="" className="w-72" />
      <h1 className="mt-4 text-3xl font-semibold">Wrong turn</h1>
      <p className="mt-2 text-fg-secondary">We couldn't find that page. It may have moved, or the car may no longer be listed.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/" className="btn-primary">Go home</Link>
        <Link to="/cars" className="btn-ghost">Browse cars</Link>
      </div>
    </div>
  )
}
