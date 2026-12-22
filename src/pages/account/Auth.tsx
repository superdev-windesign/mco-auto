import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { BellIcon, ClipboardCheckIcon, GaugeUpIcon, HeartIcon } from '@agenticuix/react'
import { useCar, useTitle } from '../../lib/hooks'
import CarPic from '../../components/CarPic'
import IconTile, { type Hue, type IconType } from '../../components/IconTile'
import GoogleButton from '../../components/GoogleButton'
import { useUser } from '../../lib/store'

const PERKS: [IconType, Hue, string][] = [
  [HeartIcon, 'pink', 'Shortlist cars and get a price-drop alert'],
  [ClipboardCheckIcon, 'lime', 'Download a comparison report for the cars you pick'],
  [BellIcon, 'yellow', 'Save searches and track your enquiries'],
  [GaugeUpIcon, 'cyan', 'Share your mileage with other buyers'],
]

function Shell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  const car = useCar('hyundai-creta')
  return (
    <div className="wrap grid items-center gap-10 py-10 lg:grid-cols-2 lg:py-16">
      <div className="hidden lg:block">
        {car && <CarPic car={car} bare className="aspect-[16/9] w-full" sizes="560px" />}
        <h2 className="mt-6 text-3xl font-semibold leading-tight">Your shortlist, alerts and enquiries in one garage</h2>
        <ul className="mt-6 grid gap-3">
          {PERKS.map(([icon, hue, text]) => (
            <li key={text} className="flex items-center gap-3"><IconTile icon={icon} hue={hue} size="sm" />{text}</li>
          ))}
        </ul>
      </div>
      <div className="card mx-auto w-full max-w-md p-6 sm:p-8">
        <h1 className="text-3xl font-semibold">{title}</h1>
        <p className="mt-1.5 text-fg-secondary">{sub}</p>
        {children}
      </div>
    </div>
  )
}

export function Login() {
  useTitle('Sign in')
  const user = useUser()
  const nav = useNavigate()
  const next = new URLSearchParams(useLocation().search).get('next') || '/account'
  // Only pages of this site: "//other.site" would leave it.
  const target = /^\/(?!\/)/.test(next) ? next : '/account'
  if (user) return <Navigate to={target} replace />
  return (
    <Shell title="Sign in" sub="Use your Google account. No password to remember.">
      <div className="mt-6 grid gap-4">
        <GoogleButton onDone={() => nav(target, { replace: true })} />
        <p className="text-sm text-fg-secondary">
          We only get your name, email and photo from Google. New here? Your account is made the first time you sign in. See our <Link to="/privacy" className="link">privacy policy</Link>.
        </p>
      </div>
    </Shell>
  )
}
