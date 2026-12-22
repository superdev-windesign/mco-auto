import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Breadcrumb } from '../components/ui'
import { waLink } from '../components/widgets'
import { useCars, useTitle } from '../lib/hooks'
import { addLead, useUser } from '../lib/store'

export function About() {
  useTitle('About MCO Auto')
  const cars = useCars()
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['About']]} />
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-semibold sm:text-4xl">About MCO Auto</h1>
        <p className="mt-4 text-lg leading-relaxed">
          MCO Auto is an independent car research site for Indian buyers. We publish variant-wise prices for {cars.length}+ models, work out on-road prices for every state and UT, collect real mileage from owners and compare cars on what they cost to run, not just what they cost to buy.
        </p>
        <h2 className="mt-8 text-2xl font-semibold">What we stand for</h2>
        <ul className="mt-3 grid gap-3 text-[17px]">
          <li><b>Real numbers.</b> Claimed mileage sits next to what owners actually get.</li>
          <li><b>Full price.</b> Road tax, registration, insurance, TCS and FASTag, shown line by line.</li>
          <li><b>No paid rankings.</b> Our lists use a published scoring formula.</li>
          <li><b>Plain language.</b> In English and Hindi.</li>
        </ul>
        <h2 className="mt-8 text-2xl font-semibold">Independence</h2>
        <p className="mt-3 text-[17px] leading-relaxed">MCO Auto is not affiliated with any carmaker. When you send an enquiry, we pass it to a dealer partner only for the car you asked about.</p>
        <Link to="/contact" className="btn-dark mt-8">Contact us</Link>
      </div>
    </div>
  )
}

export function Contact() {
  useTitle('Contact MCO Auto')
  const user = useUser()
  const [sp] = useSearchParams()
  const [f, setF] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', email: user?.email ?? '', topic: sp.get('topic') === 'guide' ? 'Guide request' : 'General', message: '' })
  const [done, setDone] = useState(false)
  const [err, setErr] = useState('')
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Contact']]} />
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Contact us</h1>
          <p className="mt-1 text-fg-secondary">Questions, corrections, partnership or a guide you'd like us to write. We reply within one working day.</p>
          {done ? (
            <div className="card mt-6 p-6">
              <p className="text-lg font-bold">Thanks, {f.name.split(' ')[0]}. We got your message.</p>
              <p className="mt-1 text-fg-secondary">Our team will get back to you on {f.email || f.phone}.</p>
            </div>
          ) : (
            <form
              className="card mt-6 grid gap-4 p-5"
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                if (f.name.trim().length < 2) return setErr('Please enter your name.')
                if (!/^\S+@\S+\.\S+$/.test(f.email) && !/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, '').slice(-10))) return setErr('Add a valid email or mobile number so we can reply.')
                if (f.message.trim().length < 5) return setErr('Please write a short message.')
                addLead({ type: 'contact', name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim(), message: `[${f.topic}] ${f.message.trim()}` })
                setDone(true)
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <label><span className="label">Name</span><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
                <label><span className="label">Topic</span>
                  <select className="input" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>
                    {['General', 'Price correction', 'Guide request', 'Dealer partnership', 'Advertising'].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>
                <label><span className="label">Email</span><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
                <label><span className="label">Mobile</span><input className="input" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
              </div>
              <label><span className="label">Message</span><textarea className="input min-h-32 py-2" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
              {err && <p className="text-sm font-semibold text-brand" role="alert">{err}</p>}
              <button className="btn-primary">Send message</button>
            </form>
          )}
        </div>
        <aside className="grid content-start gap-4">
          <div className="card p-5">
            <p className="font-display text-lg font-semibold">Reach us directly</p>
            <p className="mt-2 text-sm">Email: <b>hello@mcoauto.in</b></p>
            <p className="text-sm">WhatsApp / phone: <b>+91 90000 00000</b></p>
            <p className="text-sm text-fg-secondary">Mon–Sat, 10 am to 7 pm</p>
            <a className="btn-wa mt-4 w-full" href={waLink('Hi MCO Auto, I have a question.')} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
          </div>
        </aside>
      </div>
    </div>
  )
}

export function Privacy() {
  useTitle('Privacy policy')
  const s: [string, string][] = [
    ['What we collect', 'When you create an account or send an enquiry we collect your name, mobile number, email and city, plus the cars you shortlist, the searches you save and any mileage reports you submit.'],
    ['How we use it', 'To show your shortlist and alerts, to pass your enquiry to a dealer partner for the car you asked about, and to improve our tools. We do not sell your data.'],
    ['Dealer partners', 'An enquiry for a specific car is shared only with dealers who sell that car in or near your city.'],
    ['Cookies and storage', 'We store your preferences (state, language, PDI progress) on your device so the site remembers them.'],
    ['Your choices', 'You can edit your profile, turn off alerts, delete saved searches or ask us to delete your account by writing to hello@mcoauto.in.'],
  ]
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Privacy']]} />
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-semibold sm:text-4xl">Privacy policy</h1>
        <p className="mt-1 text-sm text-fg-secondary">Last updated 27 November 2026. Draft for review by your legal adviser before launch.</p>
        {s.map(([h, p]) => (
          <section key={h} className="mt-6">
            <h2 className="text-xl font-semibold">{h}</h2>
            <p className="mt-2 text-[17px] leading-relaxed">{p}</p>
          </section>
        ))}
      </div>
    </div>
  )
}
