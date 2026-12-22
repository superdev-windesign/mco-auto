// A tiny reactive store persisted to localStorage. It stands in for a backend in
// this build: every read/write goes through the functions below, so swapping it
// for real API calls later only touches this file.
import { useSyncExternalStore } from 'react'
import { SEED_CARS, type CarModel, type Fuel } from '../data/cars'
import { ARTICLES, type Article } from '../data/news'

export type Role = 'user' | 'admin'
export interface User {
  id: string
  name: string
  email: string
  phone: string
  city: string
  pass: string // SHA-256 hex (demo only)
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
  news: Article[]
  users: User[]
  session: string | null
  leads: Lead[]
  reports: MileageReport[]
  priceLog: PriceChange[]
  notices: Notice[]
  recent: string[]
  compare: string[] // variant ids
  stateCode: string
  lang: 'en' | 'hi'
}

const KEY = 'mco-auto-db'
const VERSION = 4

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
export { uid }

const now = () => new Date().toISOString()

function seed(): DB {
  return {
    v: VERSION,
    cars: SEED_CARS,
    news: ARTICLES,
    users: [
      // Demo admin. Password: admin123 (hashed below on first load).
      { id: 'admin', name: 'Demo Admin', email: 'admin@example.com', phone: '9000000000', city: 'Delhi', pass: '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', role: 'admin', created: '2026-11-01T00:00:00.000Z', wishlist: [], saved: [] },
    ],
    session: null,
    leads: [
      { id: 'l1', type: 'test-drive', name: 'Rohit Verma', phone: '98xxxxxx21', city: 'Jaipur', car: 'tata-nexon', date: '2026-11-29', slot: 'Morning', status: 'new', created: '2026-11-26T10:12:00.000Z' },
      { id: 'l2', type: 'quote', name: 'Sana Sheikh', phone: '97xxxxxx08', city: 'Pune', car: 'hyundai-creta', status: 'contacted', created: '2026-11-25T15:40:00.000Z' },
      { id: 'l3', type: 'loan', name: 'Prakash N.', phone: '99xxxxxx77', city: 'Bengaluru', car: 'mahindra-xuv-3xo', message: 'Loan for ₹8 lakh, 5 years', status: 'new', created: '2026-11-24T09:05:00.000Z' },
    ],
    reports: [
      { id: 'r1', car: 'maruti-swift', fuel: 'Petrol', city: 16.2, highway: 22.8, kms: 8400, note: 'Mostly Delhi traffic with AC on.', name: 'Ankit', status: 'approved', created: '2026-11-20T00:00:00.000Z' },
      { id: 'r2', car: 'tata-nexon-ev', fuel: 'Electric', city: 320, highway: 285, kms: 15200, note: 'Long Range, Eco mode in city.', name: 'Meera', status: 'approved', created: '2026-11-18T00:00:00.000Z' },
      { id: 'r3', car: 'hyundai-creta', fuel: 'Petrol', city: 11.4, highway: 16.9, kms: 5100, note: 'IVT, Bengaluru traffic.', name: 'Karthik', status: 'pending', created: '2026-11-26T00:00:00.000Z' },
    ],
    priceLog: [
      { id: 'p1', car: 'maruti-e-vitara', from: [0, 0], to: [17.5, 26], date: '2026-11-26', kind: 'LAUNCH' },
      { id: 'p2', car: 'tata-sierra', from: [0, 0], to: [11.49, 21.29], date: '2026-11-25', kind: 'LAUNCH' },
      { id: 'p3', car: 'hyundai-venue', from: [7.94, 13.62], to: [7.94, 15.69], date: '2026-11-24', kind: 'FACELIFT' },
      { id: 'p4', car: 'toyota-innova-hycross', from: [19.77, 30.98], to: [19.94, 31.34], date: '2026-11-22', kind: 'PRICE' },
      { id: 'p5', car: 'tata-nexon', from: [7.99, 15.99], to: [7.99, 15.8], date: '2026-11-08', kind: 'PRICE' },
      { id: 'p6', car: 'skoda-octavia-rs', from: [0, 0], to: [44, 46], date: '2026-11-10', kind: 'LAUNCH' },
    ],
    notices: [],
    recent: [],
    compare: [],
    stateCode: 'DL',
    lang: 'en',
  }
}

// Cars and articles ship with the build, so only admin changes to them are stored.
// Returning visitors then always see the latest prices and articles.
interface Edits<T> {
  changed: T[]
  removed: string[]
}
type Stored = Omit<DB, 'cars' | 'news'> & { cars: Edits<CarModel>; news: Edits<Article> }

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
      const d = JSON.parse(raw) as Stored | DB
      // Version 3 stored full copies of both lists: keep the account data, take the lists from the build.
      if (d.v === 3) return { ...(d as DB), v: VERSION, cars: SEED_CARS, news: ARTICLES }
      if (d.v === VERSION) {
        const s = d as Stored
        for (const u of s.users) if (u.id === 'admin') u.email = 'admin@example.com'
        return { ...s, cars: applyEdits(SEED_CARS, s.cars), news: applyEdits(ARTICLES, s.news) }
      }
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
    const stored: Stored = { ...db, cars: editsOf(db.cars, SEED_CARS), news: editsOf(db.news, ARTICLES) }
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
  )
}

export function resetDemo() {
  db = seed()
  persist()
  listeners.forEach((l) => l())
}

// ---------- Auth ----------
export async function sha256(s: string) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
  } catch {
    // Fallback for contexts without SubtleCrypto (not secure; demo only)
    let h = 0
    for (const c of s) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0
    return 'x' + (h >>> 0).toString(16)
  }
}

export async function signUp(u: { name: string; email: string; phone: string; city: string; password: string }) {
  const email = u.email.trim().toLowerCase()
  if (db.users.some((x) => x.email === email)) throw new Error('An account with this email already exists.')
  const pass = await sha256(u.password)
  const id = uid()
  update((d) => {
    d.users.push({ id, name: u.name.trim(), email, phone: u.phone.trim(), city: u.city.trim(), pass, role: 'user', created: now(), wishlist: [], saved: [] })
    d.session = id
    d.notices.push({ id: uid(), userId: id, text: `Welcome to Motor Cosmo, ${u.name.trim().split(' ')[0]}! Save cars and searches to get price alerts.`, link: '/account', date: now(), read: false })
  })
}

export async function signIn(email: string, password: string) {
  const u = db.users.find((x) => x.email === email.trim().toLowerCase())
  const pass = await sha256(password)
  if (!u || u.pass !== pass) throw new Error('Email or password is incorrect.')
  update((d) => {
    d.session = u.id
  })
  return u
}

export const signOut = () => update((d) => void (d.session = null))

export function useUser() {
  return useDB((d) => d.users.find((u) => u.id === d.session) ?? null)
}

// ---------- Wishlist / saved searches ----------
export function toggleWish(slug: string) {
  update((d) => {
    const u = d.users.find((x) => x.id === d.session)
    if (!u) return
    u.wishlist = u.wishlist.includes(slug) ? u.wishlist.filter((s) => s !== slug) : [slug, ...u.wishlist]
  })
}

export function saveSearch(label: string, query: string, maxPrice?: number) {
  update((d) => {
    const u = d.users.find((x) => x.id === d.session)
    if (!u) return
    u.saved.unshift({ id: uid(), label, query, maxPrice, alerts: true, created: now() })
  })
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
      // Price-drop alerts for wishlists and saved searches
      if (prev && car.price[0] < prev.price[0]) {
        for (const u of d.users) {
          const inWish = u.wishlist.includes(car.slug)
          const matching = u.saved.filter((s) => s.alerts && matchesQuery(car, s.query))
          if (inWish || matching.length) {
            d.notices.push({
              id: uid(), userId: u.id, date: now(), read: false, link: `/car/${car.slug}`,
              text: `Price drop: ${car.name} now starts at ₹${car.price[0]} Lakh (was ₹${prev.price[0]} Lakh)${matching.length ? ` and matches your saved search "${matching[0].label}"` : ''}.`,
            })
          }
        }
      }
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
  if (fuel && !fuel.split(',').some((f) => c.fuels.includes(f as Fuel))) return false
  if (body && !body.split(',').includes(c.body)) return false
  if (brand && !brand.split(',').includes(c.brand)) return false
  if (trans === 'auto' && !c.trans.some((t) => t !== 'Manual')) return false
  if (trans === 'manual' && !c.trans.includes('Manual')) return false
  if (min && c.price[1] < min) return false
  if (max && c.price[0] > max) return false
  if (seats && c.seats < seats) return false
  if (q && !`${c.name} ${c.brand} ${c.body}`.toLowerCase().includes(q)) return false
  return true
}

// ---------- Leads ----------
export function addLead(l: Omit<Lead, 'id' | 'status' | 'created'>) {
  update((d) => {
    d.leads.unshift({ ...l, id: uid(), status: 'new', created: now(), userId: d.session ?? undefined })
    if (d.session) {
      d.notices.push({ id: uid(), userId: d.session, date: now(), read: false, link: '/account', text: `We received your ${l.type.replace('-', ' ')} request${l.car ? ' for ' + (d.cars.find((c) => c.slug === l.car)?.name ?? '') : ''}. A dealer partner will call you.` })
    }
  })
}

export function addReport(r: Omit<MileageReport, 'id' | 'status' | 'created'>) {
  update((d) => {
    d.reports.unshift({ ...r, id: uid(), status: 'pending', created: now(), userId: d.session ?? undefined })
  })
}

export function viewed(slug: string) {
  if (db.recent[0] === slug) return
  update((d) => {
    d.recent = [slug, ...d.recent.filter((s) => s !== slug)].slice(0, 8)
  })
}

export function setStateCode(code: string) {
  update((d) => void (d.stateCode = code))
}

export function toggleCompare(variantId: string) {
  update((d) => {
    if (d.compare.includes(variantId)) d.compare = d.compare.filter((v) => v !== variantId)
    else d.compare = [...d.compare, variantId].slice(-4)
  })
}
