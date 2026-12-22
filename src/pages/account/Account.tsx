import { useMemo, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { brandBySlug } from '../../data/brands'
import { Button, Chip, Tab, TabList, Tabs, type ChipColor } from '@agenticuix/react'
import { TextBox, Tick } from '../../components/form'
import { CarCard, Empty, TableCard } from '../../components/ui'
import { fmtDate } from '../../lib/format'
import { useCars, useTitle } from '../../lib/hooks'
import { matchesQuery, sha256, signOut, update, useDB, useUser } from '../../lib/store'

const TABS: [string, string][] = [
  ['shortlist', 'Shortlist'],
  ['saved', 'Saved searches'],
  ['alerts', 'Alerts'],
  ['enquiries', 'Enquiries'],
  ['mileage', 'My mileage reports'],
  ['profile', 'Profile'],
]

const STATUS: Record<string, ChipColor> = {
  new: 'blue',
  contacted: 'yellow',
  scheduled: 'lime',
  closed: 'gray',
  pending: 'yellow',
  approved: 'lime',
  rejected: 'rose',
}

export default function Account() {
  useTitle('My Garage')
  const user = useUser()
  const cars = useCars()
  const leads = useDB((d) => d.leads)
  const reports = useDB((d) => d.reports)
  const notices = useDB((d) => d.notices)
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('tab') || 'shortlist'
  const myLeads = useMemo(() => leads.filter((l) => l.userId === user?.id), [leads, user])
  const myReports = useMemo(() => reports.filter((r) => r.userId === user?.id), [reports, user])
  const myNotices = useMemo(() => notices.filter((n) => n.userId === user?.id).slice().reverse(), [notices, user])
  const [profile, setProfile] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', city: user?.city ?? '' })
  const [pw, setPw] = useState({ next: '', msg: '' })
  const [savedMsg, setSavedMsg] = useState('')
  if (!user) return <Navigate to="/login?next=/account" replace />
  const shortlist = user.wishlist.map((s) => cars.find((c) => c.slug === s)).filter(Boolean)
  const count = (k: string) => (k === 'shortlist' ? shortlist.length : k === 'saved' ? user.saved.length : k === 'alerts' ? myNotices.filter((n) => !n.read).length : k === 'enquiries' ? myLeads.length : k === 'mileage' ? myReports.length : 0)

  return (
    <div className="wrap py-8">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid size-14 place-items-center rounded-control-md bg-navy text-2xl font-semibold text-white">{user.name.slice(0, 1).toUpperCase()}</span>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-semibold sm:text-4xl">My Garage</h1>
          <p className="text-fg-secondary">{user.name}, {user.email}{user.city ? `, ${user.city}` : ''}</p>
        </div>
        {user.role === 'admin' && <Link to="/admin" className="btn-primary">Open admin panel</Link>}
        <Button variant="secondary" onPress={signOut}>Sign out</Button>
      </div>

      <Tabs className="mt-6" selectedKey={tab} onSelectionChange={(k) => setSp({ tab: String(k) })}>
        <TabList aria-label="My Garage" className="overflow-x-auto">
          {TABS.map(([k, l]) => (
            <Tab key={k} id={k} count={count(k) || undefined}>{l}</Tab>
          ))}
        </TabList>
      </Tabs>

      <div className="mt-6">
        {tab === 'shortlist' &&
          (shortlist.length ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {shortlist.map((c) => <CarCard key={c!.slug} car={c!} />)}
              </div>
              {shortlist.length >= 2 && (
                <Link to={`/compare/${shortlist[0]!.slug}-vs-${shortlist[1]!.slug}`} className="btn-primary mt-6">Compare first two</Link>
              )}
              <p className="mt-3 text-sm text-fg-secondary">You'll get an alert here and on the bell icon when any shortlisted car's starting price drops.</p>
            </>
          ) : (
            <Empty title="Your shortlist is empty">Tap the heart on any car to save it here. <Link to="/cars" className="link">Browse cars</Link></Empty>
          ))}

        {tab === 'saved' &&
          (user.saved.length ? (
            <ul className="grid gap-3">
              {user.saved.map((s) => {
                const n = cars.filter((c) => c.status !== 'upcoming' && matchesQuery(c, s.query)).length
                return (
                  <li key={s.id} className="card flex flex-wrap items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{s.label}</p>
                      <p className="text-sm text-fg-secondary">{n} cars match now, saved {fmtDate(s.created)}</p>
                    </div>
                    <Tick checked={s.alerts} onChange={() => update((d) => { const u = d.users.find((x) => x.id === user.id)!; const x = u.saved.find((y) => y.id === s.id)!; x.alerts = !x.alerts })}>Price-drop alerts</Tick>
                    <Link to={`/cars?${s.query}`} className="btn-ghost text-sm">Open</Link>
                    <Button variant="ghost" onPress={() => update((d) => { const u = d.users.find((x) => x.id === user.id)!; u.saved = u.saved.filter((y) => y.id !== s.id) })}>Delete</Button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <Empty title="No saved searches yet">Set filters on the <Link to="/cars" className="link">cars page</Link> and tap "Save search and get alerts".</Empty>
          ))}

        {tab === 'alerts' &&
          (myNotices.length ? (
            <ul className="grid gap-2">
              {myNotices.map((n) => (
                <li key={n.id} className={`card p-4 ${n.read ? '' : '!border-accent-600'}`}>
                  <Link to={n.link} className="font-semibold hover:text-accent-700">{n.text}</Link>
                  <p className="text-xs text-fg-secondary">{new Date(n.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                </li>
              ))}
            </ul>
          ) : (
            <Empty title="No alerts yet" />
          ))}

        {tab === 'enquiries' &&
          (myLeads.length ? (
            <TableCard>
                <thead>
                  <tr><th>Type</th><th>Car</th><th>Details</th><th>Submitted</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {myLeads.map((l) => {
                    const c = cars.find((x) => x.slug === l.car)
                    return (
                      <tr key={l.id}>
                        <td className="font-semibold capitalize">{l.type.replace('-', ' ')}</td>
                        <td>{c ? <Link to={`/car/${c.slug}`} className="link">{brandBySlug(c.brand)?.name} {c.name}</Link> : '—'}{l.variant && <span className="block text-xs text-fg-secondary">{l.variant}</span>}</td>
                        <td className="text-sm">{l.date ? `${l.date}, ${l.slot}` : l.message ?? '—'}</td>
                        <td className="text-sm text-fg-secondary">{fmtDate(l.created)}</td>
                        <td><Chip variant="compact" color={STATUS[l.status]} className="capitalize">{l.status}</Chip></td>
                      </tr>
                    )
                  })}
                </tbody>
              </TableCard>
          ) : (
            <Empty title="No enquiries yet">Book a test drive or ask for the best price from any car page.</Empty>
          ))}

        {tab === 'mileage' &&
          (myReports.length ? (
            <ul className="grid gap-2">
              {myReports.map((r) => {
                const c = cars.find((x) => x.slug === r.car)
                return (
                  <li key={r.id} className="card flex flex-wrap items-center gap-3 p-4 text-sm">
                    <Link to={`/car/${r.car}`} className="font-semibold hover:text-accent-700">{c?.name ?? r.car}</Link>
                    <span>{r.fuel}: {r.city} in the city, {r.highway} on the highway</span>
                    <Chip variant="compact" color={STATUS[r.status]} className="ml-auto capitalize">{r.status}</Chip>
                  </li>
                )
              })}
            </ul>
          ) : (
            <Empty title="No mileage reports yet">Open your car's page and add your real mileage to help other buyers.</Empty>
          ))}

        {tab === 'profile' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form
              className="card grid gap-4 p-5"
              onSubmit={(e) => {
                e.preventDefault()
                update((d) => { const u = d.users.find((x) => x.id === user.id)!; u.name = profile.name.trim() || u.name; u.phone = profile.phone.trim(); u.city = profile.city.trim() })
                setSavedMsg('Profile saved.')
              }}
            >
              <h2 className="text-xl font-semibold">Profile</h2>
              <TextBox label="Name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
              <TextBox label="Mobile" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
              <TextBox label="City" value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} />
              {savedMsg && <p className="text-sm font-medium text-status-success-text">{savedMsg}</p>}
              <button className="btn-primary">Save profile</button>
            </form>
            <form
              className="card grid content-start gap-4 p-5"
              onSubmit={async (e) => {
                e.preventDefault()
                if (pw.next.length < 6) return setPw({ ...pw, msg: 'Use at least 6 characters.' })
                const h = await sha256(pw.next)
                update((d) => void (d.users.find((x) => x.id === user.id)!.pass = h))
                setPw({ next: '', msg: 'Password updated.' })
              }}
            >
              <h2 className="text-xl font-semibold">Change password</h2>
              <TextBox label="New password" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ next: e.target.value, msg: '' })} />
              {pw.msg && <p className="text-sm font-semibold">{pw.msg}</p>}
              <button className="btn-ghost">Update password</button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
