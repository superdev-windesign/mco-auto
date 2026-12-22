import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Logo } from '../../components/Layout'
import { useTitle } from '../../lib/hooks'
import { signIn, signUp, useUser } from '../../lib/store'

function Shell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[70vh] lg:grid-cols-2">
      <div className="text-fg hidden flex-col justify-between border border-accent-100 bg-accent-50 p-10 lg:flex">
        <Logo light />
        <div>
          <h2 className="text-4xl font-semibold leading-tight">Your shortlist, alerts and enquiries in one garage.</h2>
          <ul className="mt-6 grid gap-3 text-fg-secondary">
            <li>• Shortlist cars and get a price-drop alert</li>
            <li>• Save searches and hear when new cars match</li>
            <li>• Track test drives and dealer quotes</li>
            <li>• Share your real mileage with other buyers</li>
          </ul>
        </div>
        <p className="text-sm text-fg-secondary">Free. No spam.</p>
      </div>
      <div className="grid place-items-center p-6">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="mt-1 text-fg-secondary">{sub}</p>
          {children}
        </div>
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
    <Shell title="Sign in" sub="Welcome back to MCO Auto.">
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
        <label>
          <span className="label">Email</span>
          <input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          <span className="label">Password</span>
          <input className="input" type="password" autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} required />
        </label>
        {err && <p className="text-sm font-semibold text-brand" role="alert">{err}</p>}
        <button className="btn-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="text-sm text-fg-secondary">New here? <Link to={`/signup${loc.search}`} className="link">Create a free account</Link></p>
        <div className="rounded-xl bg-paper p-3 text-sm">
          <p className="font-semibold">Demo admin login</p>
          <p className="text-fg-secondary">admin@mcoauto.in / admin123</p>
          <button type="button" className="link mt-1 text-sm" onClick={() => { setEmail('admin@mcoauto.in'); setPass('admin123') }}>Fill in demo admin</button>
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
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })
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
        <label>
          <span className="label">Full name</span>
          <input className="input" autoComplete="name" value={f.name} onChange={set('name')} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="label">Email</span>
            <input className="input" type="email" autoComplete="email" value={f.email} onChange={set('email')} />
          </label>
          <label>
            <span className="label">Mobile</span>
            <input className="input" inputMode="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} />
          </label>
        </div>
        <label>
          <span className="label">City</span>
          <input className="input" autoComplete="address-level2" value={f.city} onChange={set('city')} />
        </label>
        <label>
          <span className="label">Password</span>
          <input className="input" type="password" autoComplete="new-password" value={f.password} onChange={set('password')} />
        </label>
        {err && <p className="text-sm font-semibold text-brand" role="alert">{err}</p>}
        <button className="btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
        <p className="text-sm text-fg-secondary">Already have an account? <Link to="/login" className="link">Sign in</Link></p>
      </form>
    </Shell>
  )
}
