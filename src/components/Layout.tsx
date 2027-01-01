import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  BellIcon,
  BookOpenIcon,
  BulbIcon,
  Button,
  CalculatorIcon,
  CarIcon,
  ChecklistIcon,
  ChevronDownIcon,
  CloseButton,
  Dialog,
  Drawer,
  Dropdown,
  DropdownPopover,
  DropdownTrigger,
  GitCompareIcon,
  GridIcon,
  IconButton,
  MapPinIcon,
  Menu,
  MenuIcon,
  MenuItem,
  MenuSection,
  MenuSeparator,
  MenuTrigger,
  Modal as DsModal,
  NewspaperIcon,
  PiggyBankIcon,
  SearchField,
  SearchIcon,
  TrendDownIcon,
} from '@agenticuix/react'
import { BRANDS } from '../data/brands'
import { pageView, trackSearch } from '../lib/analytics'
import { useCars, findVariant } from '../lib/hooks'
import { setLang, useLang, useT } from '../lib/i18n'
import { lakh } from '../lib/format'
import { applyHead } from '../lib/head'
import { INSTAGRAM } from '../lib/seo'
import { signOut, toggleCompare, update, useDB, useUser } from '../lib/store'
import CarPic from './CarPic'
import { linkTo, SECTIONS, type Section } from '../data/articles'
import { useArticles } from '../lib/articles'
import { Segments } from './form'
import IconTile, { type Hue, type IconType } from './IconTile'
import { BrandLogo, StateSelect } from './ui'
import { WA_NUMBER, waLink } from './widgets'

export { INSTAGRAM }

export function Logo() {
  return <img src="/brand/motorcosmo-logo.svg" alt="Motor Cosmo" className="h-8 w-auto sm:h-9" />
}

type NavLinkDef = { label: string; to: string; icon: IconType; hue: Hue; note: string }

const MAIN: NavLinkDef[] = [
  { label: 'New cars', to: '/cars', icon: CarIcon, hue: 'cyan', note: 'Every car on sale, with filters' },
  { label: 'Compare', to: '/compare', icon: GitCompareIcon, hue: 'violet', note: 'Up to 4 variants side by side' },
  { label: 'On-road price', to: '/on-road-price', icon: MapPinIcon, hue: 'orange', note: 'Road tax and fees in your state' },
  { label: 'News', to: '/news', icon: NewspaperIcon, hue: 'lime', note: 'Launches, prices and policy' },
  { label: 'Blog', to: '/blog', icon: BulbIcon, hue: 'yellow', note: 'Buying, owning and running a car' },
]

const MORE: NavLinkDef[] = [
  { label: 'Brands', to: '/brands', icon: GridIcon, hue: 'cyan', note: `All ${BRANDS.length} carmakers` },
  { label: 'EMI calculator', to: '/tools/emi', icon: CalculatorIcon, hue: 'yellow', note: 'Monthly EMI for any loan' },
  { label: 'Ownership cost', to: '/tools/ownership-cost', icon: PiggyBankIcon, hue: 'pink', note: '5-year fuel, service and resale' },
  { label: 'Price changes', to: '/price-changes', icon: TrendDownIcon, hue: 'lime', note: 'Recent cuts and hikes' },
  { label: 'Buying guides', to: '/guides', icon: BookOpenIcon, hue: 'violet', note: 'Best-car lists and how-tos' },
  { label: 'PDI checklist', to: '/guides/car-pdi-checklist', icon: ChecklistIcon, hue: 'orange', note: 'Tick-box list for delivery day' },
]

interface Hit {
  label: string
  sub: string
  to: string
  brand?: string
  car?: string
  section?: Section
}

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT()
  const cars = useCars()
  const { list: articles } = useArticles()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [hi, setHi] = useState(0)
  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    const out: Hit[] = []
    const asHit = (c: (typeof cars)[number]): Hit => {
      const bn = BRANDS.find((b) => b.slug === c.brand)?.name ?? ''
      return { label: `${bn} ${c.name}`, sub: `${lakh(c.price[0])} onwards`, to: `/car/${c.slug}`, car: c.slug }
    }
    if (s.length < 2) return ['hyundai-creta', 'tata-nexon', 'maruti-swift', 'mahindra-xuv-3xo', 'kia-seltos'].flatMap((x) => cars.filter((c) => c.slug === x).map(asHit))
    for (const b of BRANDS) if (b.name.toLowerCase().includes(s)) out.push({ label: `${b.name} cars`, sub: 'Brand', to: `/brand/${b.slug}`, brand: b.slug })
    for (const c of cars) if (asHit(c).label.toLowerCase().includes(s)) out.push(asHit(c))
    const reads = articles.filter((a) => `${a.title} ${(a.tags ?? []).join(' ')}`.toLowerCase().includes(s)).map((a): Hit => ({ label: a.title, sub: `${SECTIONS[a.section].name}, ${a.cat}`, to: linkTo(a), section: a.section }))
    // Cars come first, but an article that fits always gets a place.
    return [...out.slice(0, reads.length ? 5 : 7), ...reads].slice(0, 7)
  }, [q, cars, articles])
  const go = (to: string) => {
    trackSearch(q, to)
    nav(to)
    setQ('')
    setHi(0)
    onClose()
  }
  return (
    <DsModal isOpen={open} onOpenChange={(o) => !o && onClose()} size="md" isDismissable>
      <Dialog title="Search">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            if (results[hi]) go(results[hi].to)
            else if (q.trim()) go(`/cars?q=${encodeURIComponent(q.trim())}`)
          }}
        >
          <SearchField
            autoFocus
            aria-label="Search cars, brands and articles"
            placeholder={t('Search cars, brands…')}
            value={q}
            onChange={(v) => (setQ(v), setHi(0))}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') setHi((h) => Math.min(h + 1, results.length - 1))
              if (e.key === 'ArrowUp') setHi((h) => Math.max(h - 1, 0))
            }}
          />
          <p className="mb-1 mt-4 text-xs font-medium text-fg-secondary">{q.trim().length < 2 ? 'Popular cars' : results.length ? 'Results' : `Nothing found for “${q}”`}</p>
          <ul className="-mx-2 grid min-h-[320px] content-start gap-0.5">
            {results.map((r, i) => {
              const car = r.car ? cars.find((c) => c.slug === r.car) : undefined
              return (
                <li key={r.to}>
                  <Link
                    to={r.to}
                    onClick={(e) => (e.preventDefault(), go(r.to))}
                    onMouseEnter={() => setHi(i)}
                    className={`flex items-center gap-3 rounded-control-md px-2 py-2 transition-colors duration-200 ${i === hi ? 'bg-sunken' : ''}`}
                  >
                    {car ? <CarPic car={car} bare className="h-10 w-16 shrink-0" sizes="64px" /> : r.brand ? <span className="grid w-16 shrink-0 place-items-center"><BrandLogo slug={r.brand} size={36} /></span> : <span className="grid w-16 shrink-0 place-items-center"><IconTile icon={r.section === 'blog' ? BulbIcon : NewspaperIcon} hue={r.section === 'blog' ? 'yellow' : 'lime'} size="sm" /></span>}
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-fg">{r.label}</span>
                      <span className="block truncate text-sm text-fg-secondary">{r.sub}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </form>
      </Dialog>
    </DsModal>
  )
}

function Bell() {
  const user = useUser()
  const all = useDB((d) => d.notices)
  const mine = useMemo(() => all.filter((n) => n.userId === user?.id).slice().reverse(), [all, user])
  const unread = mine.filter((n) => !n.read).length
  const [open, setOpen] = useState(false)
  if (!user) return null
  return (
    <Dropdown
      isOpen={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (o && unread) update((d) => d.notices.forEach((n) => n.userId === user.id && (n.read = true)))
      }}
    >
      <DropdownTrigger aria-label={`Alerts, ${unread} unread`} className="relative grid size-10 place-items-center rounded-control-md text-fg-secondary transition-colors duration-200 hover:bg-sunken hover:text-fg">
        <BellIcon className="size-5" aria-hidden />
        {unread > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-status-danger-solid px-1 text-[10px] font-semibold text-white">{unread}</span>}
      </DropdownTrigger>
      <DropdownPopover aria-label="Alerts" placement="bottom end" className="w-80">
        <p className="px-3 pb-1 pt-2 text-sm font-semibold">Alerts</p>
        {mine.length === 0 && <p className="px-3 py-3 text-sm text-fg-secondary">No alerts yet. Shortlist a car or save a search to get price-drop alerts.</p>}
        <ul className="max-h-80 overflow-y-auto">
          {mine.slice(0, 12).map((n) => (
            <li key={n.id}>
              <Link to={n.link} onClick={() => setOpen(false)} className="block rounded-control-md px-3 py-2 text-sm transition-colors duration-200 hover:bg-sunken">
                {n.text}
                <span className="block text-xs text-fg-secondary">{new Date(n.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
              </Link>
            </li>
          ))}
        </ul>
      </DropdownPopover>
    </Dropdown>
  )
}

function UserMenu() {
  const t = useT()
  const nav = useNavigate()
  const user = useUser()
  if (!user)
    return (
      <Link to="/login" className="btn-primary whitespace-nowrap">
        {t('Sign in')}
      </Link>
    )
  return (
    <MenuTrigger>
      <Button variant="secondary" trailingIcon={ChevronDownIcon} aria-label="Account menu">
        {user.name.split(' ')[0]}
      </Button>
      <Menu placement="bottom end" onAction={(k) => (k === 'out' ? signOut() : nav(String(k)))}>
        <MenuSection title={user.email}>
          <MenuItem id="/account">{t('My Garage')}</MenuItem>
          <MenuItem id="/account?tab=saved">Saved searches</MenuItem>
          {user.role === 'admin' ? <MenuItem id="/admin">Admin panel</MenuItem> : null}
        </MenuSection>
        <MenuSeparator />
        <MenuItem id="out">Sign out</MenuItem>
      </Menu>
    </MenuTrigger>
  )
}

function LanguageSwitch() {
  const lang = useLang()
  return <Segments label="Language" value={lang} onChange={(l) => setLang(l)} options={[['en', 'English'], ['hi', 'हिंदी']]} />
}

const navClass = (on: boolean) =>
  `relative whitespace-nowrap rounded-control-sm px-3 py-2 text-[15px] font-medium transition-colors duration-200 after:absolute after:inset-x-3 after:-bottom-[13px] after:h-0.5 after:rounded-full after:bg-accent-600 after:transition-opacity after:duration-200 ${on ? 'text-fg after:opacity-100' : 'text-fg-secondary after:opacity-0 hover:text-fg'}`

function Header() {
  const t = useT()
  const nav = useNavigate()
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const loc = useLocation()
  useEffect(() => setMenu(false), [loc.pathname, loc.hash])
  const inMore = MORE.some((m) => loc.pathname.startsWith(m.to))
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="wrap flex h-16 items-center gap-2">
        <Link to="/" className="shrink-0 rounded-control-sm">
          <Logo />
        </Link>
        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
          {MAIN.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => navClass(isActive)}>
              {t(l.label)}
            </NavLink>
          ))}
          <MenuTrigger>
            <Button variant="ghost" trailingIcon={ChevronDownIcon} className={inMore ? '!text-fg' : '!text-fg-secondary'}>
              More
            </Button>
            <Menu popoverClassName="w-80" onAction={(k) => nav(String(k))}>
              {MORE.map((l) => (
                <MenuItem key={l.to} id={l.to} icon={l.icon} description={l.note} textValue={l.label}>
                  {t(l.label)}
                </MenuItem>
              ))}
            </Menu>
          </MenuTrigger>
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <IconButton icon={SearchIcon} variant="ghost" aria-label="Search" onClick={() => setSearch(true)} />
          <Bell />
          <UserMenu />
          <span className="lg:hidden">
            <IconButton icon={MenuIcon} variant="secondary" aria-label="Open menu" onClick={() => setMenu(true)} />
          </span>
        </div>
      </div>
      <SearchDialog open={search} onClose={() => setSearch(false)} />
      <Drawer placement="end" size="sm" isOpen={menu} onOpenChange={setMenu} isDismissable>
        <Dialog title="Menu">
          <nav className="grid gap-1" aria-label="Menu">
            {[...MAIN, ...MORE].map((l) => (
              <NavLink key={l.to} to={l.to} onClick={() => setMenu(false)} className="-mx-2 flex items-center gap-3 rounded-control-md px-2 py-2 transition-colors duration-200 hover:bg-sunken">
                <IconTile icon={l.icon} hue={l.hue} size="sm" />
                <span className="min-w-0">
                  <span className="block font-medium text-fg">{t(l.label)}</span>
                  <span className="block truncate text-sm text-fg-secondary">{l.note}</span>
                </span>
              </NavLink>
            ))}
          </nav>
          <div className="mt-5 grid gap-4 border-t border-line pt-5">
            <StateSelect id="state-mobile" label="State for on-road prices" />
            <LanguageSwitch />
          </div>
        </Dialog>
      </Drawer>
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
    <div className="rise fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface shadow-[0_-8px_24px_rgb(13_27_42/0.1)]">
      <div className="wrap flex flex-wrap items-center gap-2 py-3">
        <p className="mr-1 text-sm font-semibold">Compare ({items.length} of 4)</p>
        {items.map(({ car, variant }) => (
          <span key={variant.id} className="inline-flex max-w-[240px] items-center gap-2 rounded-control-md border border-line bg-surface py-1 pl-2 pr-1 text-sm">
            <CarPic car={car} bare className="h-7 w-12 shrink-0" sizes="64px" />
            <span className="truncate" title={`${car.name} ${variant.name}`}>{car.name} {variant.name}</span>
            <CloseButton size="xs" aria-label={`Remove ${car.name} ${variant.name}`} onClick={() => toggleCompare(variant.id)} />
          </span>
        ))}
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" onPress={() => update((d) => void (d.compare = []))}>Clear</Button>
          <Link to={`/compare?v=${ids.join(',')}`} className={`btn-primary ${items.length < 2 ? 'pointer-events-none opacity-60' : ''}`} aria-disabled={items.length < 2}>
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
    ['Explore', [['New cars', '/cars'], ['Just launched', '/cars?status=new'], ['Upcoming cars', '/cars?status=upcoming'], ['Brands', '/brands'], ['Compare cars', '/compare'], ['Price changes', '/price-changes']]],
    ['Tools and guides', [['Car Match', '/tools/car-match'], ['On-road price', '/on-road-price'], ['EMI calculator', '/tools/emi'], ['Ownership cost', '/tools/ownership-cost'], ['Best car lists', '/guides'], ['PDI checklist', '/guides/car-pdi-checklist']]],
    ['Motor Cosmo', [['About us', '/about'], ['Contact us', '/contact'], ['News', '/news'], ['Blog', '/blog'], ['My Garage', '/account'], ['Privacy policy', '/privacy']]],
  ]
  return (
    <footer className="mt-16 border-t border-line bg-surface text-fg-secondary">
      <div className="mc-gradient h-1" aria-hidden />
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">Variant prices, state-wise on-road estimates, honest comparisons and five-year ownership costs, so you pick the right car once.</p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="btn-ghost text-sm">@motorcosmo7 on Instagram</a>
            {WA_NUMBER && <a href={waLink('Hi Motor Cosmo, I need help choosing a car.')} target="_blank" rel="noreferrer" className="btn-ghost text-sm">WhatsApp us</a>}
          </div>
          <div className="mt-5">
            <LanguageSwitch />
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
        <div className="wrap grid gap-2 py-6 text-xs leading-relaxed">
          <p>Prices are indicative ex-showroom figures. On-road prices are estimates that vary by state, city and dealer, so please confirm with an authorised dealer before buying. Motor Cosmo is independent and not affiliated with any carmaker. Brand names and logos belong to their owners. Car images belong to the carmaker or photographer credited on each one; backgrounds are removed from some of them.</p>
          <p>© 2026 Motor Cosmo. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default function Layout({ children }: { children: ReactNode }) {
  const loc = useLocation()
  const first = useRef(true)
  // Before the effects of the page itself, so its events come after its page view.
  useLayoutEffect(() => pageView(loc.pathname), [loc.pathname])
  useEffect(() => {
    if (loc.hash) document.getElementById(loc.hash.slice(1))?.scrollIntoView()
    else if (!first.current) window.scrollTo(0, 0)
    // The first page came with its own head from the server; the ones opened after it need theirs set.
    applyHead(loc.pathname, first.current)
    first.current = false
  }, [loc.pathname, loc.hash])
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-control-sm focus:bg-surface focus:p-2">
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
