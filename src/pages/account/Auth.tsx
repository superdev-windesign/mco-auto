import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { BellIcon, Button, ClipboardCheckIcon, GaugeUpIcon, HeartIcon } from '@agenticuix/react'
import { useCar, useTitle } from '../../lib/hooks'
import CarPic from '../../components/CarPic'
import IconTile, { type Hue, type IconType } from '../../components/IconTile'
import { TextBox } from '../../components/form'
import { signIn, signUp, useUser } from '../../lib/store'

const PERKS: [IconType, Hue, string][] = [
  [HeartIcon, 'pink', 'Shortlist cars and get a price-drop alert'],
  [BellIcon, 'yellow', 'Save searches and hear when new cars match'],
  [ClipboardCheckIcon, 'lime', 'Track test drives and dealer quotes'],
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
  const loc = useLocation()
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const next = new URLSearchParams(loc.search).get('next') || '/account'
  if (user) return <Navigate to={next} replace />
  return (
    <Shell title="Sign in" sub="Welcome back to Motor Cosmo.">
      <form
        className="mt-6 grid gap-4"
        onSubmit={async (e) => {
          e.preventDefault()
          setErr('')
          setBusy(true)
          try {
            const u = await signIn(email, pass)
            nav(u.role === 'admin' && next === '/account' ? '/admin' : next, { replace: true })
          } catch (x) {
            setErr((x as Error).message)
          } finally {
            setBusy(false)
          }
        }}
      >
        <TextBox label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <TextBox label="Password" type="password" autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} required />
        {err && <p className="text-sm font-medium text-status-danger-text" role="alert">{err}</p>}
        <Button type="submit" variant="primary" isDisabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
        <p className="text-sm text-fg-secondary">New here? <Link to={`/signup${loc.search}`} className="link">Create a free account</Link></p>
        <div className="rounded-tile bg-sunken p-4 text-sm">
          <p className="font-semibold">Demo admin login</p>
          <p className="text-fg-secondary">admin@example.com / admin123</p>
          <button type="button" className="link mt-1 text-sm" onClick={() => { setEmail('admin@example.com'); setPass('admin123') }}>Fill in demo admin</button>
        </div>
      </form>
    </Shell>
  )
}

export function Signup() {
  useTitle('Create account')
  const user = useUser()
  const nav = useNavigate()
  const [f, setF] = useState({ name: '', email: '', phone: '', city: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/account" replace />
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  return (
    <Shell title="Create your account" sub="Takes 30 seconds.">
      <form
        className="mt-6 grid gap-4"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault()
          setErr('')
          if (f.name.trim().length < 2) return setErr('Please enter your name.')
          if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Please enter a valid email.')
          if (!/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, '').slice(-10))) return setErr('Please enter a valid 10-digit mobile number.')
          if (f.password.length < 6) return setErr('Password must be at least 6 characters.')
          setBusy(true)
          try {
            await signUp(f)
            nav('/account', { replace: true })
          } catch (x) {
            setErr((x as Error).message)
          } finally {
            setBusy(false)
          }
        }}
      >
        <TextBox label="Full name" autoComplete="name" value={f.name} onChange={set('name')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextBox label="Email" type="email" autoComplete="email" value={f.email} onChange={set('email')} />
          <TextBox label="Mobile" inputMode="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} />
        </div>
        <TextBox label="City" autoComplete="address-level2" value={f.city} onChange={set('city')} />
        <TextBox label="Password" type="password" autoComplete="new-password" value={f.password} onChange={set('password')} />
        {err && <p className="text-sm font-medium text-status-danger-text" role="alert">{err}</p>}
        <Button type="submit" variant="primary" isDisabled={busy}>{busy ? 'Creating…' : 'Create account'}</Button>
        <p className="text-sm text-fg-secondary">Already have an account? <Link to="/login" className="link">Sign in</Link></p>
      </form>
    </Shell>
  )
}
