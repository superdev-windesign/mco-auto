import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { INSTAGRAM } from '../components/Layout'
import { SelectBox, TextArea, TextBox } from '../components/form'
import { Breadcrumb } from '../components/ui'
import { WA_NUMBER, waLink } from '../components/widgets'
import { useCars, useTitle } from '../lib/hooks'
import { addLead, useUser } from '../lib/store'

export function About() {
  useTitle('About Motor Cosmo')
  const cars = useCars()
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['About']]} />
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-semibold sm:text-4xl">About Motor Cosmo</h1>
        <p className="mt-4 text-lg leading-relaxed">
          Motor Cosmo is an independent car research site for Indian buyers. We publish variant-wise prices for {cars.length}+ models, work out on-road prices for every state and UT, and compare cars on what they cost to run, not just what they cost to buy.
        </p>
        <h2 className="mt-8 text-2xl font-semibold">What we stand for</h2>
        <ul className="mt-3 grid gap-3 text-[17px]">
          <li><b className="font-semibold">Real numbers.</b> Claimed mileage sits next to what you can expect on the road.</li>
          <li><b className="font-semibold">Full price.</b> Road tax, registration, insurance, TCS and FASTag, shown line by line.</li>
          <li><b className="font-semibold">No paid rankings.</b> Our lists use a published scoring formula.</li>
          <li><b className="font-semibold">Plain language.</b> In English and Hindi.</li>
        </ul>
        <h2 className="mt-8 text-2xl font-semibold">Where our numbers come from</h2>
        <ul className="mt-3 grid gap-3 text-[17px]">
          <li><b className="font-semibold">Prices and specs.</b> Collected per variant from carmakers' own sites and Indian car publications. Each car page says in which month we last checked it. Prices are ex-showroom, Delhi.</li>
          <li><b className="font-semibold">On-road price.</b> Our estimate: ex-showroom price plus the state's road tax, registration, first-year insurance, TCS and FASTag. <Link to="/guides/how-on-road-price-is-calculated" className="font-medium text-accent-700 underline">How it is calculated</Link>.</li>
          <li><b className="font-semibold">Cosmo score.</b> Safety counts for 36%, efficiency for 24%, space for 20% and value for money for 20%. It is a formula, the same for every car, and nobody can pay to change it.</li>
          <li><b className="font-semibold">What we do not know.</b> A dash in a table means we could not confirm it. Spotted a mistake? <Link to="/contact" className="font-medium text-accent-700 underline">Tell us</Link> and we will correct it.</li>
        </ul>
        <h2 className="mt-8 text-2xl font-semibold">Independence</h2>
        <p className="mt-3 text-[17px] leading-relaxed">Motor Cosmo is not affiliated with any carmaker. When you ask for a price or a test drive, we pass it only to a dealer for that car.</p>
        <Link to="/contact" className="btn-primary mt-8">Contact us</Link>
      </div>
    </div>
  )
}

export function Contact() {
  useTitle('Contact Motor Cosmo')
  const user = useUser()
  const [sp] = useSearchParams()
  const [f, setF] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', email: user?.email ?? '', topic: sp.get('topic') === 'guide' ? 'Guide request' : 'General', message: '' })
  const [done, setDone] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Contact']]} />
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Contact us</h1>
          <p className="mt-2 text-fg-secondary">Questions, corrections, partnership or a guide you'd like us to write.</p>
          {done ? (
            <div className="card mt-6 p-6">
              <p className="text-lg font-semibold">Thanks, {f.name.split(' ')[0]}. We got your message.</p>
              <p className="mt-1 text-fg-secondary">Our team will get back to you on {f.email || f.phone}.</p>
            </div>
          ) : (
            <form
              className="card mt-6 grid gap-4 p-5"
              noValidate
              onSubmit={async (e) => {
                e.preventDefault()
                if (busy) return
                if (f.name.trim().length < 2) return setErr('Please enter your name.')
                if (!/^\S+@\S+\.\S+$/.test(f.email) && !/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, '').slice(-10))) return setErr('Add a valid email or mobile number so we can reply.')
                if (f.message.trim().length < 5) return setErr('Please write a short message.')
                setErr('')
                setBusy(true)
                try {
                  await addLead({ type: 'contact', name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim(), message: `[${f.topic}] ${f.message.trim()}` })
                  setDone(true)
                } catch (x) {
                  setErr((x as Error).message)
                } finally {
                  setBusy(false)
                }
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <TextBox label="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
                <SelectBox label="Topic" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>
                    {['General', 'Price correction', 'Guide request', 'Dealer partnership', 'Advertising'].map((t) => <option key={t}>{t}</option>)}
                  </SelectBox>
                <TextBox label="Email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
                <TextBox label="Mobile" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
              </div>
              <TextArea label="Message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
              {err && <p className="text-sm font-medium text-status-danger-text" role="alert">{err}</p>}
              <button className="btn-primary" disabled={busy}>{busy ? 'Sending...' : 'Send message'}</button>
            </form>
          )}
        </div>
        <aside className="grid content-start gap-4">
          <div className="card p-5">
            <p className="text-lg font-semibold">Reach us directly</p>
            <p className="mt-2 text-sm">Send us a message on Instagram{WA_NUMBER && ' or WhatsApp'}.</p>
            <a className="btn-ghost mt-4 w-full" href={INSTAGRAM} target="_blank" rel="noreferrer">@motorcosmo7 on Instagram</a>
            {WA_NUMBER && <a className="btn-wa mt-2 w-full" href={waLink('Hi Motor Cosmo, I have a question.')} target="_blank" rel="noreferrer">Chat on WhatsApp</a>}
          </div>
        </aside>
      </div>
    </div>
  )
}

export function Privacy() {
  useTitle('Privacy policy')
  const s: [string, string][] = [
    ['Signing in with Google', 'When you sign in we receive your name, email address and profile photo from Google. We never see your Google password and cannot read your Gmail, contacts or files. You can remove our access any time from your Google account settings.'],
    ['What we keep', 'Your name, email and photo link, plus what you add yourself: mobile number, city, shortlisted cars, saved searches, comparison reports, enquiries and mileage reports. If you send an enquiry without signing in, we keep only what is in the form.'],
    ['How we use it', 'To show your garage, to make your comparison reports, to answer your enquiries and to see which cars people compare. We do not sell your data and we do not show third-party ads based on it.'],
    ['When we share it', 'If you ask for a quote or a test drive, we may give your name, number and city to a dealer for that car so they can arrange it. A mileage report you send shows the name you type in it, once we approve it.'],
    ['Cookies and storage', 'One cookie keeps you signed in for up to 30 days. Your state, language, compare list and recently viewed cars stay in your browser. Google loads its own sign-in script only on pages that show the Google button. Some articles have a YouTube video: its preview picture comes from YouTube, and the player loads only when you press play.'],
    ['Google Analytics', 'We use Google Analytics to see which pages and tools people use, roughly where they are (city level) and which site or app they came from. It sets cookies that last up to 2 years and gives your browser a random number. We never send it your name, phone number, email or what you write in a form, and its advertising features are off. To stop it, block cookies for this site or use Google\'s opt-out add-on (tools.google.com/dlpage/gaoptout). In Europe and the UK it sets no cookies.'],
    ['Your choices', 'You can edit your profile, delete saved searches or delete your whole account in My Garage, under Profile. Deleting removes your profile, shortlist, saved searches and comparison reports from our server, and from backups within 14 days. Enquiries and mileage reports you already sent stay, without a link to your account; message us on Instagram to have those removed too.'],
  ]
  return (
    <div className="wrap py-8">
      <Breadcrumb items={[['Home', '/'], ['Privacy']]} />
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-semibold sm:text-4xl">Privacy policy</h1>
        <p className="mt-2 text-sm text-fg-secondary">Last updated 29 December 2026.</p>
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
