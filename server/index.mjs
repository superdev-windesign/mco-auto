// Motor Cosmo API: Google sign-in, enquiries, mileage reports and comparison reports.
// No packages needed: Node 22.13+ with its built-in SQLite. Nginx sends /api here (see README.md in this folder).
//
// Settings (environment): PORT, HOST, DB_FILE, GOOGLE_CLIENT_ID, ADMIN_EMAILS (comma separated).
import { createServer } from 'node:http'
import { createHash, createPublicKey, randomBytes, randomUUID, verify } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'

const env = process.env
const CLIENT_ID = env.GOOGLE_CLIENT_ID ?? ''
const ADMINS = new Set((env.ADMIN_EMAILS ?? '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean))
const CERTS_URL = env.GOOGLE_CERTS_URL ?? 'https://www.googleapis.com/oauth2/v3/certs'
const SESSION_DAYS = 30

const db = new DatabaseSync(env.DB_FILE ?? 'motorcosmo.db')
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, sub TEXT UNIQUE NOT NULL, email TEXT NOT NULL, name TEXT NOT NULL, picture TEXT,
    phone TEXT NOT NULL DEFAULT '', city TEXT NOT NULL DEFAULT '', data TEXT NOT NULL DEFAULT '{}', created TEXT NOT NULL, seen TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (
    hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY, type TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, city TEXT, car TEXT, variant TEXT,
    date TEXT, slot TEXT, message TEXT, user_id TEXT REFERENCES users(id) ON DELETE SET NULL, status TEXT NOT NULL DEFAULT 'new', created TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS mileage (
    id TEXT PRIMARY KEY, car TEXT NOT NULL, fuel TEXT NOT NULL, city REAL NOT NULL, highway REAL NOT NULL, kms INTEGER NOT NULL, note TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL, user_id TEXT REFERENCES users(id) ON DELETE SET NULL, status TEXT NOT NULL DEFAULT 'pending', created TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS comparisons (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, variants TEXT NOT NULL, state TEXT NOT NULL DEFAULT '', created TEXT NOT NULL);
`)

const now = () => new Date().toISOString()
const sha = (s) => createHash('sha256').update(s).digest('hex')

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
const fail = (status, message) => {
  throw new HttpError(status, message)
}

// ---------- Google ID token ----------
let certs = { keys: [], until: 0 }
async function googleKey(kid) {
  if (Date.now() > certs.until || !certs.keys.some((k) => k.kid === kid)) {
    const r = await fetch(CERTS_URL, { signal: AbortSignal.timeout(8000) })
    if (!r.ok) fail(502, 'Google did not answer. Please try again.')
    const age = Number(/max-age=(\d+)/.exec(r.headers.get('cache-control') ?? '')?.[1] ?? 3600)
    certs = { keys: (await r.json()).keys, until: Date.now() + age * 1000 }
  }
  return certs.keys.find((k) => k.kid === kid) ?? fail(401, 'Sign-in failed. Please try again.')
}

/** Checks the signature and every claim that matters, and returns the claims. */
export async function verifyGoogle(token) {
  const bad = () => fail(401, 'Sign-in failed. Please try again.')
  const [h, p, s, extra] = String(token ?? '').split('.')
  if (!h || !p || !s || extra !== undefined) bad()
  let head, claims
  try {
    head = JSON.parse(Buffer.from(h, 'base64url'))
    claims = JSON.parse(Buffer.from(p, 'base64url'))
  } catch {
    bad()
  }
  if (head.alg !== 'RS256') bad()
  const key = createPublicKey({ key: await googleKey(head.kid), format: 'jwk' })
  if (!verify('RSA-SHA256', Buffer.from(`${h}.${p}`), key, Buffer.from(s, 'base64url'))) bad()
  const t = Date.now() / 1000
  if (!CLIENT_ID || claims.aud !== CLIENT_ID) bad()
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss)) bad()
  if (!(claims.exp > t - 30) || claims.iat > t + 300) bad()
  if (!claims.sub || !claims.email || claims.email_verified !== true) bad()
  return claims
}

// ---------- Sessions ----------
const cookieOf = (req) => /(?:^|;\s*)mc_session=([\w-]+)/.exec(req.headers.cookie ?? '')?.[1]
const setCookie = (res, value, seconds) => res.setHeader('Set-Cookie', `mc_session=${value}; Path=/api; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Lax`)

function userOf(req) {
  const c = cookieOf(req)
  if (!c) return null
  return db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.hash = ? AND s.expires > ?').get(sha(c), Date.now()) ?? null
}
const isAdmin = (u) => ADMINS.has(u.email.toLowerCase())
const mustSignIn = (req) => userOf(req) ?? fail(401, 'Please sign in first.')
const mustBeAdmin = (req) => {
  const u = mustSignIn(req)
  return isAdmin(u) ? u : fail(403, 'This account is not an admin.')
}

const publicUser = (u) => {
  const { wishlist = [], saved = [] } = JSON.parse(u.data)
  return { id: u.id, name: u.name, email: u.email, picture: u.picture ?? '', phone: u.phone, city: u.city, role: isAdmin(u) ? 'admin' : 'user', created: u.created, wishlist, saved }
}
const leadOut = ({ user_id, ...l }) => ({ ...Object.fromEntries(Object.entries(l).filter(([, v]) => v !== null)), ...(user_id ? { userId: user_id } : {}) })
const garage = (u) => ({
  user: publicUser(u),
  leads: db.prepare('SELECT * FROM leads WHERE user_id = ? ORDER BY created DESC LIMIT 100').all(u.id).map(leadOut),
  comparisons: db.prepare('SELECT id, variants, state, created FROM comparisons WHERE user_id = ? ORDER BY created DESC LIMIT 20').all(u.id).map((c) => ({ ...c, variants: JSON.parse(c.variants) })),
})

// ---------- Input ----------
const text = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max) : '')
const long = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').trim().slice(0, max) : '')
const slug = (v) => (/^[a-z0-9-]{1,80}$/.test(v ?? '') ? v : '')
const orNull = (s) => s || null
const phoneOf = (v) => {
  const d = String(v ?? '').replace(/\D/g, '').slice(-10)
  return /^[6-9]\d{9}$/.test(d) ? d : ''
}
const oneOf = (v, list) => (list.includes(v) ? v : fail(400, 'Something in the form is not right.'))
const LEAD_TYPES = ['test-drive', 'quote', 'whatsapp', 'contact', 'callback', 'loan']
const FUELS = ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid']

async function readBody(req) {
  if (!/^application\/json/.test(req.headers['content-type'] ?? '')) fail(415, 'Send JSON.')
  let size = 0
  const parts = []
  for await (const c of req) {
    size += c.length
    if (size > 64_000) fail(413, 'That is too much text.')
    parts.push(c)
  }
  try {
    const b = JSON.parse(Buffer.concat(parts).toString('utf8') || '{}')
    if (b && typeof b === 'object' && !Array.isArray(b)) return b
  } catch {
    /* falls through */
  }
  return fail(400, 'Could not read the request.')
}

// A few writes per person every ten minutes is plenty.
const hits = new Map()
function limit(req, name, max) {
  const key = `${name} ${req.headers['x-real-ip'] ?? req.socket.remoteAddress}`
  const t = Date.now()
  const list = (hits.get(key) ?? []).filter((x) => t - x < 600_000)
  if (list.length >= max) fail(429, 'Too many tries. Please wait a few minutes.')
  hits.set(key, [...list, t])
}
setInterval(() => {
  const t = Date.now()
  for (const [k, l] of hits) if (t - l.at(-1) > 600_000) hits.delete(k)
  db.prepare('DELETE FROM sessions WHERE expires < ?').run(t)
}, 600_000).unref()

// ---------- Routes ----------
const routes = {
  'GET /api/health': () => ({ ok: true }),
  'GET /api/config': () => ({ googleClientId: CLIENT_ID }),
  'GET /api/me': (req) => {
    const u = userOf(req)
    return u ? garage(u) : { user: null }
  },

  'POST /api/auth/google': async (req, res) => {
    limit(req, 'auth', 30)
    const c = await verifyGoogle((await readBody(req)).credential)
    const name = text(c.name, 80) || c.email.split('@')[0]
    const old = db.prepare('SELECT id FROM users WHERE sub = ?').get(c.sub)
    const id = old?.id ?? randomUUID()
    if (old) db.prepare('UPDATE users SET email = ?, picture = ?, seen = ? WHERE id = ?').run(c.email, orNull(text(c.picture, 500)), now(), id)
    else db.prepare('INSERT INTO users (id, sub, email, name, picture, created, seen) VALUES (?, ?, ?, ?, ?, ?, ?)').run(id, c.sub, c.email, name, orNull(text(c.picture, 500)), now(), now())
    const key = randomBytes(32).toString('base64url')
    db.prepare('INSERT INTO sessions (hash, user_id, expires) VALUES (?, ?, ?)').run(sha(key), id, Date.now() + SESSION_DAYS * 86_400_000)
    setCookie(res, key, SESSION_DAYS * 86_400)
    return { ...garage(db.prepare('SELECT * FROM users WHERE id = ?').get(id)), isNew: !old }
  },
  'POST /api/auth/logout': (req, res) => {
    const c = cookieOf(req)
    if (c) db.prepare('DELETE FROM sessions WHERE hash = ?').run(sha(c))
    setCookie(res, '', 0)
    return { ok: true }
  },

  'PATCH /api/me': async (req) => {
    const u = mustSignIn(req)
    const b = await readBody(req)
    const data = JSON.parse(u.data)
    if (Array.isArray(b.wishlist)) data.wishlist = [...new Set(b.wishlist.map(slug).filter(Boolean))].slice(0, 200)
    if (Array.isArray(b.saved))
      data.saved = b.saved.slice(0, 50).map((s) => ({ id: text(s?.id, 40), label: text(s?.label, 120), query: text(s?.query, 500), ...(Number(s?.maxPrice) > 0 ? { maxPrice: Number(s.maxPrice) } : {}), alerts: s?.alerts === true, created: text(s?.created, 30) }))
    db.prepare('UPDATE users SET name = ?, phone = ?, city = ?, data = ? WHERE id = ?').run(
      'name' in b ? text(b.name, 80) || u.name : u.name, 'phone' in b ? phoneOf(b.phone) : u.phone, 'city' in b ? text(b.city, 60) : u.city, JSON.stringify(data), u.id)
    return { user: publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(u.id)) }
  },
  'DELETE /api/me': (req, res) => {
    db.prepare('DELETE FROM users WHERE id = ?').run(mustSignIn(req).id)
    setCookie(res, '', 0)
    return { ok: true }
  },

  'POST /api/leads': async (req) => {
    limit(req, 'lead', 12)
    const b = await readBody(req)
    const u = userOf(req)
    const l = {
      id: randomUUID(), type: oneOf(b.type, LEAD_TYPES), name: text(b.name, 80), phone: phoneOf(b.phone), email: orNull(text(b.email, 120)), city: orNull(text(b.city, 60)),
      car: orNull(slug(b.car)), variant: orNull(text(b.variant, 120)), date: orNull(/^\d{4}-\d{2}-\d{2}$/.test(b.date ?? '') ? b.date : ''), slot: orNull(text(b.slot, 30)),
      message: orNull(long(b.message, 1500)), user_id: u?.id ?? null, status: 'new', created: now(),
    }
    if (l.name.length < 2) fail(400, 'Please enter your name.')
    if (l.email && !/^\S+@\S+\.\S+$/.test(l.email)) l.email = null
    if (!l.phone && !(l.type === 'contact' && l.email)) fail(400, l.type === 'contact' ? 'Add a valid email or mobile number so we can reply.' : 'Please enter a valid 10-digit mobile number.')
    const k = Object.keys(l)
    db.prepare(`INSERT INTO leads (${k.join(', ')}) VALUES (${k.map(() => '?').join(', ')})`).run(...Object.values(l))
    return { lead: leadOut(l) }
  },

  'GET /api/mileage': () => ({ reports: db.prepare("SELECT id, car, fuel, city, highway, kms, note, name, status, created FROM mileage WHERE status = 'approved' ORDER BY created DESC LIMIT 2000").all() }),
  'POST /api/mileage': async (req) => {
    limit(req, 'mileage', 8)
    const b = await readBody(req)
    const n = (v, max) => (Number(v) > 0 && Number(v) <= max ? Math.round(Number(v) * 10) / 10 : fail(400, 'Please check the mileage numbers.'))
    const r = {
      id: randomUUID(), car: slug(b.car) || fail(400, 'Pick a car.'), fuel: oneOf(b.fuel, FUELS), city: n(b.city, 900), highway: n(b.highway, 900), kms: Math.round(n(b.kms, 1_000_000)),
      note: long(b.note, 600), name: text(b.name, 60) || 'Owner', user_id: userOf(req)?.id ?? null, status: 'pending', created: now(),
    }
    const k = Object.keys(r)
    db.prepare(`INSERT INTO mileage (${k.join(', ')}) VALUES (${k.map(() => '?').join(', ')})`).run(...Object.values(r))
    return { report: leadOut(r) }
  },

  'POST /api/comparisons': async (req) => {
    const u = mustSignIn(req)
    limit(req, 'comparison', 40)
    const b = await readBody(req)
    const variants = (Array.isArray(b.variants) ? b.variants : []).map((v) => text(v, 160)).filter(Boolean).slice(0, 4)
    if (variants.length < 2) fail(400, 'Pick at least two cars.')
    const c = { id: randomUUID(), variants, state: text(b.state, 4), created: now() }
    db.prepare('INSERT INTO comparisons (id, user_id, variants, state, created) VALUES (?, ?, ?, ?, ?)').run(c.id, u.id, JSON.stringify(variants), c.state, c.created)
    return { comparison: c }
  },

  'GET /api/admin/all': (req) => {
    mustBeAdmin(req)
    return {
      users: db.prepare('SELECT * FROM users ORDER BY created DESC LIMIT 5000').all().map(publicUser),
      leads: db.prepare('SELECT * FROM leads ORDER BY created DESC LIMIT 5000').all().map(leadOut),
      reports: db.prepare('SELECT * FROM mileage ORDER BY created DESC LIMIT 5000').all().map(leadOut),
      comparisons: db.prepare('SELECT c.id, c.variants, c.state, c.created, u.name, u.email FROM comparisons c JOIN users u ON u.id = c.user_id ORDER BY c.created DESC LIMIT 5000').all().map((c) => ({ ...c, variants: JSON.parse(c.variants) })),
    }
  },
  'PATCH /api/admin/lead': async (req) => {
    mustBeAdmin(req)
    const b = await readBody(req)
    db.prepare('UPDATE leads SET status = ? WHERE id = ?').run(oneOf(b.status, ['new', 'contacted', 'scheduled', 'closed']), text(b.id, 40))
    return { ok: true }
  },
  'PATCH /api/admin/mileage': async (req) => {
    mustBeAdmin(req)
    const b = await readBody(req)
    db.prepare('UPDATE mileage SET status = ? WHERE id = ?').run(oneOf(b.status, ['pending', 'approved', 'rejected']), text(b.id, 40))
    return { ok: true }
  },
}

/** A write has to come from a page of the same site. */
function sameSite(req) {
  const o = req.headers.origin
  if (!o) return false
  try {
    return new URL(o).host === req.headers.host
  } catch {
    return false
  }
}

export const server = createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  try {
    const route = routes[`${req.method} ${new URL(req.url, 'http://x').pathname}`] ?? fail(404, 'Not found.')
    if (req.method !== 'GET' && !sameSite(req)) fail(403, 'Open this from the Motor Cosmo website.')
    res.end(JSON.stringify(await route(req, res)))
  } catch (e) {
    if (!(e instanceof HttpError)) console.error(req.method, req.url, e)
    res.statusCode = e instanceof HttpError ? e.status : 500
    res.end(JSON.stringify({ error: e instanceof HttpError ? e.message : 'Something went wrong. Please try again.' }))
  }
})
server.requestTimeout = 15_000

server.listen(Number(env.PORT ?? 8787), env.HOST ?? '127.0.0.1', () => console.log(`Motor Cosmo API on ${server.address().port}`))
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => server.close(() => (db.close(), process.exit(0))))
