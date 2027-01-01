// A tiny reactive store. Preferences live in this browser (localStorage). The account, the shortlist,
// enquiries, mileage reports and comparison reports live on our server; see lib/api.ts and server/.
import { carItems, setVisitor, track } from './analytics'
import { api } from './api'
import { seatsOf, variantsOf } from './calc'
import { useSyncExternalStore } from 'react'
import { SEED_CARS, type CarModel, type Fuel } from '../data/cars'

export type Role = 'user' | 'admin'
export interface User {
  id: string
  name: string
  email: string
  picture: string
  phone: string
  city: string
  role: Role
  created: string
  wishlist: string[]
  saved: SavedSearch[]
}

export interface SavedSearch {
  id: string
  label: string
  query: string // URL search params for /cars
  maxPrice?: number
  alerts: boolean
  created: string
}

export interface Notice {
  id: string
  userId: string
  text: string
  link: string
  date: string
  read: boolean
}

export type LeadType = 'test-drive' | 'quote' | 'whatsapp' | 'contact' | 'callback' | 'loan'
export type LeadStatus = 'new' | 'contacted' | 'scheduled' | 'closed'
export interface Lead {
  id: string
  type: LeadType
  name: string
  phone: string
  email?: string
  city?: string
  car?: string
  variant?: string
  date?: string // preferred date
  slot?: string
  message?: string
  userId?: string
  status: LeadStatus
  created: string
}

export interface MileageReport {
  id: string
  car: string
  fuel: Fuel
  city: number
  highway: number
  kms: number
  note: string
  name: string
  userId?: string
  status: 'pending' | 'approved' | 'rejected'
  created: string
}

/** A comparison report the visitor downloaded. */
export interface ComparisonReport {
  id: string
  variants: string[]
  state: string
  created: string
}

export interface PriceChange {
  id: string
  car: string
  from: [number, number]
  to: [number, number]
  date: string
  kind: 'PRICE' | 'LAUNCH' | 'FACELIFT' | 'DISCONTINUED'
}

export interface DB {
  v: number
  cars: CarModel[]
  /** The signed-in visitor, as last sent by the server. */
  user: User | null
  /** This visitor's own enquiries and comparison reports. */
  leads: Lead[]
  comparisons: ComparisonReport[]
  /** Approved mileage reports from owners, plus the ones sent from this browser. */
  reports: MileageReport[]
  priceLog: PriceChange[]
  notices: Notice[]
  /** Starting price of each shortlisted car when it was last seen, for price-drop alerts. */
  seenPrice: Record<string, number>
  recent: string[]
  compare: string[] // variant ids
  stateCode: string
  lang: 'en' | 'hi'
}

const KEY = 'mco-auto-db'
const VERSION = 5

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
export { uid }

const now = () => new Date().toISOString()

function seed(): DB {
  return {
    v: VERSION,
    cars: SEED_CARS,
    user: null,
    leads: [],
    comparisons: [],
    reports: [],
    priceLog: [],
    notices: [],
    seenPrice: {},
    recent: [],
    compare: [],
    stateCode: 'DL',
    lang: 'en',
  }
}

// Cars ship with the build, so only admin changes to them are stored.
// Returning visitors then always see the latest prices.
interface Edits<T> {
  changed: T[]
  removed: string[]
}
type Stored = Omit<DB, 'cars'> & { cars: Edits<CarModel> }

function editsOf<T extends { slug: string }>(list: T[], base: T[]): Edits<T> {
  const original = new Map(base.map((x) => [x.slug, JSON.stringify(x)]))
  const kept = new Set(list.map((x) => x.slug))
  return {
    changed: list.filter((x) => original.get(x.slug) !== JSON.stringify(x)),
    removed: base.filter((x) => !kept.has(x.slug)).map((x) => x.slug),
  }
}

function applyEdits<T extends { slug: string }>(base: T[], { changed, removed }: Edits<T>): T[] {
  const bySlug = new Map(changed.map((x) => [x.slug, x]))
  const known = new Set(base.map((x) => x.slug))
  return [
    ...changed.filter((x) => !known.has(x.slug)),
    ...base.filter((x) => !removed.includes(x.slug)).map((x) => bySlug.get(x.slug) ?? x),
  ]
}

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const d = JSON.parse(raw) as Stored
      if (d.v === VERSION) return { ...d, cars: applyEdits(SEED_CARS, d.cars) }
      // Older builds kept demo accounts and enquiries in the browser. Keep only the visitor's preferences.
      return { ...seed(), recent: d.recent ?? [], compare: d.compare ?? [], stateCode: d.stateCode ?? 'DL', lang: d.lang ?? 'en' }
    }
  } catch {
    /* storage unavailable */
  }
  return seed()
}

let db: DB = load()
const listeners = new Set<() => void>()

function persist() {
  try {
    const stored: Stored = { ...db, cars: editsOf(db.cars, SEED_CARS) }
    localStorage.setItem(KEY, JSON.stringify(stored))
  } catch {
    /* ignore quota / privacy mode */
  }
}

export function update(fn: (d: DB) => void) {
  const next = structuredClone(db)
  fn(next)
  db = next
  persist()
  listeners.forEach((l) => l())
}

export function getDB() {
  return db
}

export function useDB<T>(sel: (d: DB) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => sel(db),
    () => sel(db),
  )
}

/** Drops the admin's own edits to cars in this browser. */
export function resetEdits() {
  update((d) => {
    d.cars = SEED_CARS
    d.priceLog = []
  })
}

// ---------- Account ----------
interface Garage {
  user: User | null
  leads?: Lead[]
  comparisons?: ComparisonReport[]
}

function setGarage(g: Garage) {
  update((d) => {
    d.user = g.user
    d.leads = g.leads ?? []
    d.comparisons = g.comparisons ?? []
    if (g.user) priceDrops(d, g.user)
  })
}

/** Tells the visitor when a shortlisted car starts lower than when they last looked. */
function priceDrops(d: DB, u: User) {
  const seen: Record<string, number> = {}
  for (const slug of u.wishlist) {
    const car = d.cars.find((c) => c.slug === slug)
    if (!car) continue
    const before = d.seenPrice[slug]
    if (before && car.price[0] < before)
      d.notices.push({ id: uid(), userId: u.id, date: now(), read: false, link: `/car/${slug}`, text: `Price drop: ${car.name} now starts at ₹${car.price[0]} Lakh (was ₹${before} Lakh).` })
    seen[slug] = car.price[0]
  }
  d.seenPrice = seen
}

/** Asks the server who is signed in. Runs once when the site opens. */
export async function loadAccount() {
  try {
    setGarage(await api<Garage>('GET', '/me'))
  } catch {
    /* offline or a preview without the API: keep what we have */
  }
  try {
    const { reports } = await api<{ reports: MileageReport[] }>('GET', '/mileage')
    update((d) => {
      const known = new Set(reports.map((r) => r.id))
      d.reports = [...d.reports.filter((r) => r.status === 'pending' && !known.has(r.id)), ...reports]
    })
  } catch {
    /* same */
  }
}

export async function signInWithGoogle(credential: string) {
  const g = await api<Garage & { user: User; isNew: boolean }>('POST', '/auth/google', { credential })
  setGarage(g)
  setVisitor({ signed_in: 'yes' })
  track(g.isNew ? 'sign_up' : 'login', { method: 'Google' })
  if (g.isNew)
    update((d) => void d.notices.push({ id: uid(), userId: g.user.id, text: `Welcome to Motor Cosmo, ${g.user.name.split(' ')[0]}! Shortlist cars to get price-drop alerts here.`, link: '/account', date: now(), read: false }))
  return g.user
}

export async function signOut() {
  setGarage({ user: null })
  setVisitor({ signed_in: 'no' })
  try {
    await api('POST', '/auth/logout', {})
  } catch {
    /* the cookie runs out on its own */
  }
}

export async function saveProfile(p: { name: string; phone: string; city: string }) {
  const { user } = await api<{ user: User }>('PATCH', '/me', p)
  update((d) => void (d.user = user))
}

export async function deleteAccount() {
  await api('DELETE', '/me')
  setGarage({ user: null })
}

export function useUser() {
  return useDB((d) => d.user)
}

let syncTimer: ReturnType<typeof setTimeout> | undefined
/** Changes the shortlist or the saved searches here at once, then on the server. */
export function changeGarage(fn: (u: User) => void) {
  update((d) => {
    if (!d.user) return
    fn(d.user)
    priceDrops(d, d.user)
  })
  clearTimeout(syncTimer)
  syncTimer = setTimeout(() => {
    if (db.user) api('PATCH', '/me', { wishlist: db.user.wishlist, saved: db.user.saved }).catch(() => {})
  }, 500)
}

// ---------- Wishlist / saved searches ----------
export function toggleWish(slug: string) {
  if (db.user && !db.user.wishlist.includes(slug)) track('add_to_wishlist', carItems({ slug }))
  changeGarage((u) => void (u.wishlist = u.wishlist.includes(slug) ? u.wishlist.filter((s) => s !== slug) : [slug, ...u.wishlist]))
}

export function saveSearch(label: string, query: string, maxPrice?: number) {
  track('save_search')
  changeGarage((u) => void u.saved.unshift({ id: uid(), label, query, maxPrice, alerts: true, created: now() }))
}

// ---------- Cars (admin) ----------
export function upsertCar(car: CarModel, kind: PriceChange['kind'] = 'PRICE') {
  update((d) => {
    const i = d.cars.findIndex((c) => c.slug === car.slug)
    const prev = i >= 0 ? d.cars[i] : null
    if (i >= 0) d.cars[i] = car
    else d.cars.unshift(car)
    const changed = !prev || prev.price[0] !== car.price[0] || prev.price[1] !== car.price[1]
    if (changed) {
      d.priceLog.unshift({ id: uid(), car: car.slug, from: prev ? prev.price : [0, 0], to: car.price, date: now().slice(0, 10), kind: prev ? kind : 'LAUNCH' })
    }
  })
}

export function deleteCar(slug: string) {
  update((d) => {
    d.cars = d.cars.filter((c) => c.slug !== slug)
    d.priceLog.unshift({ id: uid(), car: slug, from: [0, 0], to: [0, 0], date: now().slice(0, 10), kind: 'DISCONTINUED' })
  })
}

/** Does a car match a saved /cars query string? Shared with the listing page. */
export function matchesQuery(c: CarModel, query: string) {
  const p = new URLSearchParams(query)
  const fuel = p.get('fuel')
  const body = p.get('body')
  const brand = p.get('brand')
  const min = Number(p.get('min') || 0)
  const max = Number(p.get('max') || 0)
  const seats = Number(p.get('seats') || 0)
  const trans = p.get('trans')
  const q = (p.get('q') || '').toLowerCase()
  if (body && !body.split(',').includes(c.body)) return false
  if (brand && !brand.split(',').includes(c.brand)) return false
  // One real variant has to meet the fuel, gearbox, price and seats together.
  const fuels = fuel ? fuel.split(',') : null
  const fits = variantsOf(c).some(
    (v) =>
      (!fuels || fuels.includes(v.fuel)) &&
      (!trans || (trans === 'auto') === (v.trans !== 'Manual')) &&
      (!min || v.price >= min) &&
      (!max || v.price <= max) &&
      (!seats || Math.max(...(v.seats ? [v.seats] : seatsOf(c))) >= seats),
  )
  if (!fits) return false
  if (q && !`${c.name} ${c.brand} ${c.body}`.toLowerCase().includes(q)) return false
  return true
}

// ---------- Leads ----------
export async function addLead(l: Omit<Lead, 'id' | 'status' | 'created'>) {
  const { lead } = await api<{ lead: Lead }>('POST', '/leads', l)
  track('generate_lead', { lead_type: l.type, ...carItems({ slug: l.car, variant: l.variant }) })
  update((d) => {
    if (!d.user) return
    d.leads.unshift(lead)
    d.notices.push({ id: uid(), userId: d.user.id, date: now(), read: false, link: '/account?tab=enquiries', text: `We received your ${l.type.replace('-', ' ')} request${l.car ? ' for ' + (d.cars.find((c) => c.slug === l.car)?.name ?? '') : ''}.` })
  })
}

export async function addReport(r: Omit<MileageReport, 'id' | 'status' | 'created'>) {
  const { report } = await api<{ report: MileageReport }>('POST', '/mileage', r)
  track('mileage_report', { car: r.car })
  update((d) => void d.reports.unshift(report))
}

/** Notes that this visitor took a comparison report, and keeps it in My Garage. */
export async function addComparison(variants: string[], state: string) {
  const { comparison } = await api<{ comparison: ComparisonReport }>('POST', '/comparisons', { variants, state })
  update((d) => void (d.comparisons = [comparison, ...d.comparisons].slice(0, 20)))
}

export function viewed(slug: string) {
  if (db.recent[0] === slug) return
  update((d) => {
    d.recent = [slug, ...d.recent.filter((s) => s !== slug)].slice(0, 8)
  })
}

export function setStateCode(code: string) {
  setVisitor({ home_state: code })
  track('select_state', { state: code })
  update((d) => void (d.stateCode = code))
}

export function toggleCompare(variantId: string) {
  if (!db.compare.includes(variantId)) track('add_to_compare', { car: variantId.split('--')[0] })
  update((d) => {
    if (d.compare.includes(variantId)) d.compare = d.compare.filter((v) => v !== variantId)
    else d.compare = [...d.compare, variantId].slice(-4)
  })
}
