// node --test server/test.mjs
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { generateKeyPairSync, sign } from 'node:crypto'

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const other = generateKeyPairSync('rsa', { modulusLength: 2048 })
const google = createServer((_, r) => r.end(JSON.stringify({ keys: [{ ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256', use: 'sig' }] })))
await new Promise((r) => google.listen(0, '127.0.0.1', r))

Object.assign(process.env, { PORT: '0', DB_FILE: ':memory:', GOOGLE_CLIENT_ID: 'client-1', ADMIN_EMAILS: 'boss@example.com', GOOGLE_CERTS_URL: `http://127.0.0.1:${google.address().port}` })
const { server } = await import('./index.mjs')

let base, host
before(async () => {
  if (!server.listening) await new Promise((r) => server.once('listening', r))
  host = `127.0.0.1:${server.address().port}`
  base = `http://${host}`
})
after(() => (server.close(), server.closeAllConnections(), google.close()))

const token = (over = {}, key = privateKey, head = {}) => {
  const t = Math.floor(Date.now() / 1000)
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const body = `${enc({ alg: 'RS256', kid: 'k1', ...head })}.${enc({ iss: 'https://accounts.google.com', aud: 'client-1', sub: '1', email: 'a@example.com', email_verified: true, name: 'Asha', iat: t, exp: t + 3600, ...over })}`
  return `${body}.${sign('RSA-SHA256', Buffer.from(body), key).toString('base64url')}`
}
const call = async (method, path, body, { cookie, origin = base } = {}) => {
  const r = await fetch(base + path, { method, headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(origin ? { origin } : {}), ...(cookie ? { cookie } : {}) }, body: body && JSON.stringify(body) })
  return { status: r.status, json: await r.json(), cookie: r.headers.get('set-cookie') }
}
const login = async (over) => (await call('POST', '/api/auth/google', { credential: token(over) })).cookie.split(';')[0]

test('a good Google token signs in, and the cookie is locked down', async () => {
  const r = await call('POST', '/api/auth/google', { credential: token() })
  assert.equal(r.status, 200)
  assert.equal(r.json.user.name, 'Asha')
  assert.equal(r.json.user.role, 'user')
  assert.equal(r.json.isNew, true)
  assert.match(r.cookie, /HttpOnly; Secure; SameSite=Lax/)
  const me = await call('GET', '/api/me', null, { cookie: r.cookie.split(';')[0] })
  assert.equal(me.json.user.email, 'a@example.com')
})

test('bad tokens are refused', async () => {
  const past = Math.floor(Date.now() / 1000) - 3600
  for (const credential of [
    token({ aud: 'someone-else' }), token({ iss: 'https://evil.example' }), token({ exp: past }), token({ email_verified: false }),
    token({}, other.privateKey), token({}, privateKey, { alg: 'none' }), token({}, privateKey, { kid: 'zz' }), 'x.y.z', '', undefined,
  ]) assert.equal((await call('POST', '/api/auth/google', { credential })).status, 401)
})

test('writes from another site are refused', async () => {
  const cookie = await login()
  assert.equal((await call('PATCH', '/api/me', { city: 'Pune' }, { cookie, origin: 'https://evil.example' })).status, 403)
  assert.equal((await call('PATCH', '/api/me', { city: 'Pune' }, { cookie, origin: '' })).status, 403)
})

test('the garage is saved, and signing out ends the session', async () => {
  const cookie = await login({ sub: '2', email: 'b@example.com' })
  await call('PATCH', '/api/me', { wishlist: ['tata-nexon', '<script>'], phone: '+91 98765 43210', city: 'Pune' }, { cookie })
  const { user } = (await call('GET', '/api/me', null, { cookie })).json
  assert.deepEqual([user.wishlist, user.phone, user.city], [['tata-nexon'], '9876543210', 'Pune'])
  await call('POST', '/api/auth/logout', {}, { cookie })
  assert.equal((await call('GET', '/api/me', null, { cookie })).json.user, null)
})

test('a comparison report needs a sign-in', async () => {
  const variants = ['tata-nexon~a', 'hyundai-creta~b']
  assert.equal((await call('POST', '/api/comparisons', { variants })).status, 401)
  const cookie = await login({ sub: '3', email: 'c@example.com' })
  assert.equal((await call('POST', '/api/comparisons', { variants: ['one'] }, { cookie })).status, 400)
  assert.equal((await call('POST', '/api/comparisons', { variants, state: 'MH' }, { cookie })).status, 200)
  assert.deepEqual((await call('GET', '/api/me', null, { cookie })).json.comparisons[0].variants, variants)
})

test('enquiries are checked, saved, and only an admin can read them', async () => {
  assert.equal((await call('POST', '/api/leads', { type: 'quote', name: 'Ravi', phone: '12' })).status, 400)
  assert.equal((await call('POST', '/api/leads', { type: 'nope', name: 'Ravi', phone: '9876543210' })).status, 400)
  assert.equal((await call('POST', '/api/leads', { type: 'contact', name: 'Ravi', email: 'nope' })).status, 400)
  assert.equal((await call('POST', '/api/leads', { type: 'contact', name: 'Ravi', email: 'ravi@example.com' })).status, 200)
  const sent = await call('POST', '/api/leads', { type: 'quote', name: 'Ravi', phone: '98765 43210', car: 'tata-nexon' })
  assert.equal(sent.status, 200)
  assert.equal((await call('GET', '/api/admin/all')).status, 401)
  assert.equal((await call('GET', '/api/admin/all', null, { cookie: await login() })).status, 403)
  const boss = await login({ sub: '9', email: 'Boss@example.com' })
  await call('PATCH', '/api/admin/lead', { id: sent.json.lead.id, status: 'contacted' }, { cookie: boss })
  const all = (await call('GET', '/api/admin/all', null, { cookie: boss })).json
  assert.equal(all.leads.find((l) => l.id === sent.json.lead.id).status, 'contacted')
})

test('a mileage report shows only after approval', async () => {
  const r = await call('POST', '/api/mileage', { car: 'tata-nexon', fuel: 'Petrol', city: 12, highway: 17, kms: 8000, name: 'Ravi' })
  assert.equal((await call('GET', '/api/mileage')).json.reports.length, 0)
  await call('PATCH', '/api/admin/mileage', { id: r.json.report.id, status: 'approved' }, { cookie: await login({ sub: '9', email: 'boss@example.com' }) })
  assert.equal((await call('GET', '/api/mileage')).json.reports.length, 1)
})

test('deleting the account removes it', async () => {
  const cookie = await login({ sub: '4', email: 'd@example.com' })
  await call('DELETE', '/api/me', null, { cookie })
  assert.equal((await call('GET', '/api/me', null, { cookie })).json.user, null)
})

test('too many enquiries are slowed down', async () => {
  let last
  for (let i = 0; i < 13; i++) last = await call('POST', '/api/leads', { type: 'quote', name: 'Ravi', phone: '9876543210' })
  assert.equal(last.status, 429)
})
