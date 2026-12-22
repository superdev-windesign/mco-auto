import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { BRANDS } from '../data/brands'
import { stateByCode } from '../data/states'
import { useCars, findVariant } from '../lib/hooks'
import { setLang, useLang, useT } from '../lib/i18n'
import { signOut, toggleCompare, update, useDB, useUser } from '../lib/store'
import { BrandBadge, StateSelect } from './ui'
import { WA_NUMBER, waLink } from './widgets'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5" aria-label="MCO Auto by Motor Cosmo">
      <img src="/brand/motorcosmo-logo.svg" alt="" className={`h-7 w-auto sm:h-8 ${light ? 'brightness-0 invert' : ''}`} />
      <span className="h-6 w-px bg-line" aria-hidden />
      <span className={`text-[15px] font-semibold leading-none tracking-tight ${light ? 'text-white' : 'text-fg'}`}>
        MCO <span className="text-accent-600">Auto</span>
      </span>
    </span>
  )
}

const NAV: [string, string][] = [
  ['Find my car', '/#finder'],
  ['New cars', '/cars'],
  ['Brands', '/brands'],
  ['Compare', '/compare'],
  ['On-road price', '/on-road-price'],
  ['News', '/news'],
  ['Sales report', '/sales-report'],
  ['Guides', '/guides'],
]

const TOOLS: [string, string, string][] = [
  ['Car Match', '/tools/car-match', 'Answer 6 questions, get your best 5 cars'],
  ['EMI calculator', '/tools/emi', 'Monthly EMI for any car and loan'],
  ['Ownership cost', '/tools/ownership-cost', '5-year cost: fuel, service, insurance, resale'],
  ['On-road price', '/on-road-price', 'Exact road tax for your state'],
  ['PDI checklist', '/guides/car-pdi-checklist', 'Tick-box checklist for delivery day'],
]

function SearchBox({ onDone }: { onDone?: () => void }) {
  const t = useT()
  const cars = useCars()
  const news = useDB((d) => d.news)
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(0)
  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2) return []
    const out: { label: string; sub: string; to: string; brand?: string }[] = []
    for (const b of BRANDS) if (b.name.toLowerCase().includes(s)) out.push({ label: `${b.name} cars`, sub: 'Brand', to: `/brand/${b.slug}`, brand: b.slug })
    for (const c of cars) {
      const bn = BRANDS.find((b) => b.slug === c.brand)?.name ?? ''
      if (`${bn} ${c.name}`.toLowerCase().includes(s)) out.push({ label: `${bn} ${c.name}`, sub: `₹${c.price[0]} Lakh onwards`, to: `/car/${c.slug}`, brand: c.brand })
    }
    for (const n of news) if (n.title.toLowerCase().includes(s)) out.push({ label: n.title, sub: 'News', to: `/news/${n.slug}` })
    return out.slice(0, 8)
  }, [q, cars, news])
  const go = (to: string) => {
    nav(to)
    setQ('')
    setOpen(false)
    onDone?.()
  }
  return (
    <form
      className="relative w-full"
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        if (results[hi]) go(results[hi].to)
        else if (q.trim()) go(`/cars?q=${encodeURIComponent(q.trim())}`)
      }}
    >
      <input
        className="input !min-h-10 !rounded-full !bg-paper pl-10 text-[15px]"
        placeholder={t('Search cars, brands…')}
        value={q}
        onChange={(e) => {
          setQ(e.target.value)
          setOpen(true)
          setHi(0)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') setHi((h) => Math.min(h + 1, results.length - 1))
          if (e.key === 'ArrowUp') setHi((h) => Math.max(h - 1, 0))
        }}
        aria-label="Search cars, brands and news"
        role="combobox"
        aria-expanded={open && results.length > 0}
        aria-controls="search-list"
      />
      <svg className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-secondary" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      {open && results.length > 0 && (
        <ul id="search-list" role="listbox" className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-line bg-white shadow-xl">
          {results.map((r, i) => (
            <li key={r.to} role="option" aria-selected={i === hi}>
              <button type="button" onMouseDown={() => go(r.to)} className={`flex w-full items-center gap-3 px-3 py-2.5 text-left ${i === hi ? 'bg-paper' : ''}`}>
                {r.brand ? <BrandBadge slug={r.brand} size={30} /> : <span className="grid h-[30px] w-[30px] place-items-center rounded-lg bg-paper text-[10px] font-bold text-fg-secondary">NEWS</span>}
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{r.label}</span>
                  <span className="block text-xs text-fg-secondary">{r.sub}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  )
}

function Bell() {
  const user = useUser()
  const all = useDB((d) => d.notices)
  const mine = useMemo(() => all.filter((n) => n.userId === user?.id).slice().reverse(), [all, user])
  const unread = mine.filter((n) => !n.read).length
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  if (!user) return null
  return (
    <div className="relative" ref={ref}>
      <button
        className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-paper"
        aria-label={`Notifications, ${unread} unread`}
        onClick={() => {
          setOpen(!open)
          if (!open && unread) update((d) => d.notices.forEach((n) => n.userId === user.id && (n.read = true)))
        }}
      >
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M6 8a6 6 0 1112 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 004 0" />
        </svg>
        {unread > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-80 rounded-2xl border border-line bg-white p-2 shadow-xl">
          <p className="px-2 py-1 text-sm font-bold">Alerts</p>
          {mine.length === 0 && <p className="px-2 py-3 text-sm text-fg-secondary">No alerts yet. Shortlist a car or save a search to get price-drop alerts.</p>}
          <ul className="max-h-80 overflow-y-auto">
            {mine.slice(0, 12).map((n) => (
              <li key={n.id}>
                <Link to={n.link} onClick={() => setOpen(false)} className="block rounded-xl px-2 py-2 text-sm hover:bg-paper">
                  {n.text}
                  <span className="block text-xs text-fg-secondary">{new Date(n.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function UserMenu() {
  const t = useT()
  const user = useUser()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  if (!user)
    return (
      <Link to="/login" className="btn-dark !min-h-10 whitespace-nowrap !px-4 text-sm">
        {t('Sign in')}
      </Link>
    )
  return (
    <div className="relative" ref={ref}>
      <button className="grid h-10 w-10 place-items-center rounded-full bg-ink font-bold text-white" onClick={() => setOpen(!open)} aria-label="Account menu" aria-expanded={open}>
        {user.name.slice(0, 1).toUpperCase()}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-56 rounded-2xl border border-line bg-white p-2 shadow-xl" onClick={() => setOpen(false)}>
          <p className="truncate px-3 py-2 text-sm">
            <span className="block font-bold">{user.name}</span>
            <span className="text-fg-secondary">{user.email}</span>
          </p>
          <Link className="block rounded-lg px-3 py-2 hover:bg-paper" to="/account">{t('My Garage')}</Link>
          <Link className="block rounded-lg px-3 py-2 hover:bg-paper" to="/account?tab=saved">Saved searches</Link>
          {user.role === 'admin' && <Link className="block rounded-lg px-3 py-2 font-semibold text-brand hover:bg-paper" to="/admin">Admin panel</Link>}
          <button className="block w-full rounded-lg px-3 py-2 text-left hover:bg-paper" onClick={signOut}>Sign out</button>
        </div>
      )}
    </div>
  )
}

function Header() {
  const t = useT()
  const lang = useLang()
  const code = useDB((d) => d.stateCode)
  const [menu, setMenu] = useState(false)
  const [tools, setTools] = useState(false)
  const loc = useLocation()
  useEffect(() => {
    setMenu(false)
    setTools(false)
  }, [loc.pathname])
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="hidden border-b border-line bg-sunken text-[13px] text-fg-secondary md:block">
        <div className="wrap flex h-9 items-center justify-between gap-4">
          <p>
            Prices shown for <span className="font-semibold text-fg">{stateByCode(code).name}</span> ·{' '}
            <Link to="/on-road-price" className="underline-offset-2 hover:underline">change state</Link>
          </p>
          <div className="flex items-center gap-4">
            <a href={waLink('Hi MCO Auto, I need help choosing a car.')} target="_blank" rel="noreferrer" className="transition-colors duration-200 hover:text-fg">
              WhatsApp +{WA_NUMBER.slice(0, 2)} {WA_NUMBER.slice(2, 7)} {WA_NUMBER.slice(7)}
            </a>
            <Link to="/price-changes" className="transition-colors duration-200 hover:text-fg">{t('Price changes')}</Link>
            <div className="flex overflow-hidden rounded-control-sm border border-line-control bg-surface" role="group" aria-label="Language">
              {(['en', 'hi'] as const).map((l) => (
                <button key={l} onClick={() => setLang(l)} className={`px-2.5 py-0.5 text-xs font-semibold ${lang === l ? 'bg-accent-600 text-white' : ''}`} aria-pressed={lang === l}>
                  {l === 'en' ? 'EN' : 'हिं'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="wrap flex h-16 items-center gap-3">
        <button className="grid h-10 w-10 place-items-center rounded-lg hover:bg-paper lg:hidden" onClick={() => setMenu(!menu)} aria-label="Open menu" aria-expanded={menu}>
          <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" aria-hidden>
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>
        <nav className="ml-4 hidden items-center gap-0.5 lg:flex" aria-label="Main">
          {NAV.map(([l, to]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `rounded-control-sm px-2.5 py-2 text-[14.5px] font-medium whitespace-nowrap transition-colors duration-200 ${isActive && to !== '/#finder' ? 'text-accent-600' : 'text-fg-secondary hover:text-fg'}`}>
              {t(l)}
            </NavLink>
          ))}
          <div className="relative">
            <button className="rounded-control-sm px-2.5 py-2 text-[14.5px] font-medium whitespace-nowrap text-fg-secondary transition-colors duration-200 hover:text-fg" onClick={() => setTools(!tools)} aria-expanded={tools}>
              {t('Tools')} ▾
            </button>
            {tools && (
              <div className="absolute left-0 top-11 z-50 w-80 rounded-2xl border border-line bg-white p-2 shadow-xl">
                {TOOLS.map(([l, to, d]) => (
                  <Link key={to} to={to} className="block rounded-xl px-3 py-2 hover:bg-paper">
                    <span className="block font-semibold">{t(l)}</span>
                    <span className="text-sm text-fg-secondary">{d}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>
        <div className="ml-auto hidden w-full max-w-[300px] md:block">
          <SearchBox />
        </div>
        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <Bell />
          <UserMenu />
        </div>
      </div>
      {menu && (
        <div className="border-t border-line bg-white lg:hidden">
          <div className="wrap grid gap-1 py-3">
            <div className="md:hidden">
              <SearchBox onDone={() => setMenu(false)} />
            </div>
            {[...NAV, ...TOOLS.map(([l, to]) => [l, to] as [string, string])].map(([l, to]) => (
              <NavLink key={to + l} to={to} className="rounded-lg px-3 py-2.5 font-semibold hover:bg-paper">
                {t(l)}
              </NavLink>
            ))}
            <label className="mt-2 px-3 text-sm font-semibold text-fg-secondary">
              State for on-road prices
              <StateSelect id="state-mobile" className="mt-1" />
            </label>
            <div className="mt-2 flex gap-2 px-3">
              {(['en', 'hi'] as const).map((l) => (
                <button key={l} onClick={() => setLang(l)} className={`chip ${lang === l ? 'chip-on' : ''}`}>
                  {l === 'en' ? 'English' : 'हिंदी'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

function CompareTray() {
  const ids = useDB((d) => d.compare)
  const cars = useCars()
  const loc = useLocation()
  if (!ids.length || loc.pathname.startsWith('/compare')) return null
  const items = ids.map((id) => findVariant(cars, id)).filter(Boolean) as NonNullable<ReturnType<typeof findVariant>>[]
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 shadow-[0_-8px_24px_rgba(0,0,0,.08)] backdrop-blur">
      <div className="wrap flex flex-wrap items-center gap-2 py-3">
        <p className="mr-1 text-sm font-bold">Compare ({items.length}/4)</p>
        {items.map(({ car, variant }) => (
          <span key={variant.id} className="tag !gap-2 !py-1.5 !text-sm">
            {car.name} {variant.name}
            <button onClick={() => toggleCompare(variant.id)} aria-label={`Remove ${car.name} ${variant.name}`} className="text-fg-secondary hover:text-brand">✕</button>
          </span>
        ))}
        <div className="ml-auto flex gap-2">
          <button className="btn-ghost !min-h-10 text-sm" onClick={() => update((d) => void (d.compare = []))}>Clear</button>
          <Link to={`/compare?v=${ids.join(',')}`} className={`btn-primary !min-h-10 text-sm ${items.length < 2 ? 'pointer-events-none opacity-50' : ''}`} aria-disabled={items.length < 2}>
            {items.length < 2 ? 'Add one more' : 'Compare now'}
          </Link>
        </div>
      </div>
    </div>
  )
}

function Footer() {
  const t = useT()
  const cols: [string, [string, string][]][] = [
    ['Explore', [['New cars', '/cars'], ['Just launched', '/cars?status=new'], ['Upcoming cars', '/cars?status=upcoming'], ['Car finder', '/#finder'], ['On-road prices', '/on-road-price'], ['Compare cars', '/compare'], ['Sales report', '/sales-report'], ['Price changes', '/price-changes']]],
    ['Tools & guides', [['Car Match quiz', '/tools/car-match'], ['EMI calculator', '/tools/emi'], ['Ownership cost', '/tools/ownership-cost'], ['Buying guides', '/guides'], ['PDI checklist', '/guides/car-pdi-checklist'], ['Car news', '/news']]],
    ['MCO Auto', [['About us', '/about'], ['Contact us', '/contact'], ['Privacy policy', '/privacy'], ['My Garage', '/account'], ['Admin', '/admin']]],
  ]
  return (
    <footer className="mt-16 border-t border-line bg-surface text-fg-secondary">
      <div className="mc-gradient h-1" aria-hidden />
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            MCO Auto helps you choose your next car with variant-wise prices, state-wise on-road estimates, real owner mileage, honest comparisons and five-year ownership costs.
          </p>
          <p className="mt-4 text-sm">
            Email: <span className="text-fg">hello@mcoauto.in</span>
            <br />
            WhatsApp: <a className="text-fg hover:underline" href={waLink('Hi MCO Auto')} target="_blank" rel="noreferrer">+91 90000 00000</a>
          </p>
          <div className="mt-4 flex gap-2">
            <a href="https://www.instagram.com/motorcosmo7/" target="_blank" rel="noreferrer" className="chip">
              Motor Cosmo on Instagram
            </a>
          </div>
        </div>
        {cols.map(([h, links]) => (
          <div key={h}>
            <p className="mb-3 font-semibold text-fg">{h}</p>
            <ul className="grid gap-2 text-sm">
              {links.map(([l, to]) => (
                <li key={to + l}>
                  <Link to={to} className="transition-colors duration-200 hover:text-fg">
                    {t(l)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="wrap grid gap-2 py-6 text-xs text-fg-tertiary">
          <p>Prices are indicative ex-showroom figures. On-road prices are estimates that vary by state, city and dealer; please confirm with an authorised dealer before buying. MCO Auto is independent and not affiliated with any carmaker. Brand names belong to their owners. Car photos are used under their stated licences (credits on each image); drawn car outlines are original MCO Auto artwork. MCO Auto is made by Motor Cosmo.</p>
          <p>© 2026 MCO Auto by Motor Cosmo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default function Layout({ children }: { children: ReactNode }) {
  const loc = useLocation()
  useEffect(() => {
    if (loc.hash) document.getElementById(loc.hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [loc.pathname, loc.hash])
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-2">
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <CompareTray />
    </div>
  )
}
