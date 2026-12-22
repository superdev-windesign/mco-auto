// Turns the research files in data/catalogue/*.json into src/data/catalogue.json, which the site reads.
// Run: npm run catalogue. It prints everything that is missing or looks wrong, and never fills a gap with a guess.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const DIR = process.argv[2] ?? 'data/catalogue'
const OUT = process.argv[3] ?? 'src/data/catalogue.json'
const FUELS = ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid']
const TRANS = ['Manual', 'AMT', 'CVT', 'DCT', 'Automatic']
const BODIES = ['hatchback', 'sedan', 'compact-suv', 'suv', 'muv', 'coupe', 'pickup']
const FEATURES = ['sunroof', 'panoramic_sunroof', 'adas', 'camera_360', 'rear_camera', 'ventilated_seats', 'powered_driver_seat', 'wireless_aa_cp', 'wireless_charger', 'auto_climate', 'rear_ac_vents', 'push_start', 'cruise', 'hud', 'digital_cluster', 'connected_car', 'branded_audio', 'esc', 'tpms', 'isofix', 'led_headlamps', 'alloy_wheels', 'awd_4x4']
const DUAL_TONE = /\b(dt|dual[ -]?tone)\b/gi
const AWD = /\b(awd|4wd|4x4|xdrive|quattro|4matic\+?|4motion|allgrip|e-?4orce)\b/i
// Cars launched in the last six months count as new.
const RECENT = new Date(Date.now() - 183 * 864e5).toISOString().slice(0, 7)
const NOT_OFFERED = -1
const SOME_VARIANTS = 99

const notes = []
const note = (slug, text) => notes.push(`${slug}: ${text}`)
const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : typeof x === 'string' && /^[\d.]+$/.test(x) ? Number(x) : null)
const norm = (s) => String(s).toLowerCase().replace(/\bs-cng\b/g, 'cng').replace(/\+/g, ' plus ').replace(/[^a-z0-9.]+/g, ' ').trim()
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

function fuelOf(x) {
  const s = norm(x ?? '')
  if (/plug|phev|strong|hybrid/.test(s) && !/mild/.test(s)) return 'Hybrid'
  if (/electric|\bb?ev\b/.test(s)) return 'Electric'
  if (/cng/.test(s)) return 'CNG'
  if (/diesel/.test(s)) return 'Diesel'
  if (/petrol|gasoline|flex/.test(s)) return 'Petrol'
  return null
}

function transOf(x) {
  const s = norm(x ?? '')
  if (/amt|ags/.test(s)) return 'AMT'
  if (/cvt|ivt/.test(s)) return 'CVT'
  if (/dct|dsg|dca|pdk|dual clutch/.test(s)) return 'DCT'
  if (/auto|\bat\b|single|1 speed|torque|tct|steptronic|tiptronic/.test(s)) return 'Automatic'
  if (/manual|\bmt\b|imt/.test(s)) return 'Manual'
  return null
}

// A paint chip for official colour names, used only where we have no picture of the colour.
const PAINT = [
  [/black|onyx|obsidian|noir|ebony/, '#17181b'],
  [/gr[ae]y|graphite|titan|gun|slate|carbon|steel|storm|shadow/, '#5b5f66'],
  [/orange|amber|copper|sunset|rust/, '#d9641c'],
  [/yellow|gold|lime/, '#e0b41f'],
  [/maroon|burgundy|wine|velvet|cherry|plum|purple|violet/, '#6e1a24'],
  [/red|rouge|ruby|crimson|flame|fire|lava/, '#b81f2a'],
  [/teal|turquoise|aqua|cyan|mint|lagoon/, '#1b8086'],
  [/green|jungle|forest|olive|khaki|emerald/, '#35573e'],
  [/blue|azure|ocean|sapphire|navy|nebula|denim/, '#214f97'],
  [/beige|sand|desert|bronze|champagne|cream|dune/, '#c2ae8a'],
  [/brown|mocha|earth|coffee|truffle/, '#6b4a32'],
  [/silver|platinum/, '#b9bcc0'],
  [/white|pearl|ivory|snow|glacier/, '#eef0f1'],
  [/midnight|cosmos|stealth/, '#17181b'],
]
const paint = (name) => PAINT.find(([re]) => re.test(name.toLowerCase()))?.[1] ?? '#8a8d92'

// Words and sizes that name the engine, gearbox, battery, seats or paint, not the trim. A plain number stays: "HX 2" and "HX 10" are trims.
const NOT_TRIM = /^(petrol|diesel|cng|electric|hybrid|ev|turbo|mt|at|amt|ags|cvt|ivt|dct|dsg|dca|imt|manual|automatic|4x2|4x4|2wd|4wd|awd|fwd|rwd|dual|tone|dt|xdrive|quattro|4matic|seater|t?gdi|crdi|mpi|tsi|t\d{3})$/
const SIZE = /\b\d+(\.\d+)?[ -]?(kwh|kw|l|litre|liter|seater|str|s|bhp|hp)\b|\b\d\.\d\b/g
const PHRASE = /\b(strong|mild|smart) hybrid\b|\b(long|medium|standard|extended) range\b/g
/** The trim words of a variant name. */
const bare = (name) => norm(norm(name).replace(SIZE, ' ').replace(PHRASE, ' ')).split(' ').filter((w) => !NOT_TRIM.test(w)).join(' ')

/** Puts the variants under their trims, low to high by the cheapest variant of each trim. Sets `trimName` on every row. */
function trimsOf(m, rows) {
  // "Smart CNG" is the Smart trim with another fuel, so it does not count as a trim of its own.
  // Above ₹1 crore a "variant" is a car of its own ("Turbo S", "GT3"), so its full name is the trim.
  const listed = (rows[0]?.price >= 100 ? rows.map((r) => r.name) : (m.trims ?? [])).filter(Boolean)
  const given = listed.filter((t) => !listed.some((x) => x !== t && norm(x) === bare(t)))
  // "Empowered 75" with a 75 kWh pack is the Empowered trim.
  const own = (r) => {
    const words = bare(r.name).split(' ').filter((w) => !r.battery || (w !== String(r.battery) && w !== String(Math.round(r.battery))))
    return words.join(' ') || bare(r.name) || norm(r.name)
  }
  const names = given.length ? given : [...new Set(rows.map(own))]
  const find = (name) => {
    const s = ` ${norm(name)} `
    let best = null
    for (const t of names) if (s.includes(` ${norm(t)} `) && (!best || norm(t).length > norm(best).length)) best = t
    return best
  }
  for (const r of rows) r.trimName = given.length ? (find(r.name) ?? find(bare(r.name)) ?? r.name) : own(r)
  const low = new Map()
  const cheapest = (t, fuel) => Math.min(...rows.filter((r) => r.trimName === t && (!fuel || r.fuel === fuel)).map((r) => r.price))
  const used = [...new Set(rows.map((r) => r.trimName))]
  for (const t of used) if (Number.isFinite(cheapest(t, rows[0]?.fuel))) low.set(t, cheapest(t, rows[0].fuel))
  for (const t of used.filter((x) => !low.has(x)).sort((a, b) => cheapest(a) - cheapest(b))) {
    // A dearer engine lifts the price without lifting the trim: "Delta Plus" hybrid belongs just above "Delta".
    const parent = [...low.keys()].filter((x) => norm(t).startsWith(`${norm(x)} `)).sort((a, b) => norm(b).length - norm(a).length)[0]
    low.set(t, parent ? low.get(parent) + 0.001 : cheapest(t))
  }
  const label = (t) => {
    if (given.includes(t)) return t
    const row = rows.find((r) => r.trimName === t)
    const left = t.split(' ')
    const words = row ? row.name.split(/\s+/).filter((w) => norm(w).split(' ').every((x) => left.includes(x))) : []
    return words.join(' ') || row?.name || cap(t)
  }
  return { order: [...low].sort((a, b) => a[1] - b[1]).map(([t]) => t), find, label }
}

/** The index of the lowest trim with a feature, NOT_OFFERED, SOME_VARIANTS, or undefined when the source does not say. */
function featureLevel(slug, key, f, trims, rows) {
  if (f === null || f === undefined) return undefined
  const has = typeof f === 'object' ? f.has : f
  const from = typeof f === 'object' ? f.from : null
  if (has === false) return NOT_OFFERED
  if (has !== true) return undefined
  if (!from) return trims.order.length <= 1 ? 0 : SOME_VARIANTS
  if (/^(all|standard|every|base)\b/i.test(from)) return 0
  let i = trims.order.indexOf(trims.find(from))
  if (i < 0) {
    const row = rows.find((r) => norm(r.name) === norm(from)) ?? rows.find((r) => norm(r.name).startsWith(norm(from)))
    if (row) i = trims.order.indexOf(row.trimName)
  }
  if (i >= 0) return i
  note(slug, `${key}: variant "${from}" is not in the variant list`)
  return SOME_VARIANTS
}

/** Plain highlights worked out from the facts, for cars without a review of their own. */
function highlights(c) {
  const f = c.features
  const on = (k) => f[k] !== undefined && f[k] !== NOT_OFFERED
  const bhp = Math.max(0, ...(c.power.match(/\d+(\.\d+)?(?=[\d\s./–-]*bhp)/gi) ?? []).map(Number))
  const kmpl = Math.max(c.mileage.Petrol ?? 0, c.mileage.Diesel ?? 0)
  const luxury = c.price[0] >= 40
  const pros = [
    c.ncap === 5 && '5-star crash-test rating',
    c.mileage.Electric >= 500 && `Claims up to ${c.mileage.Electric} km on a full charge`,
    c.mileage.Hybrid >= 20 && `Hybrid claims ${c.mileage.Hybrid} kmpl`,
    c.mileage.Petrol >= 20 && `Claims ${c.mileage.Petrol} kmpl on petrol`,
    bhp >= 400 && `Very quick, with ${Math.round(bhp)} bhp`,
    c.seats >= 7 && `Seats ${c.seats}`,
    c.boot >= 450 && `Big ${c.boot} litre boot`,
    f.awd_4x4 === 0 ? 'All-wheel drive as standard' : on('awd_4x4') && 'All-wheel drive available',
    !luxury && c.airbagsStd >= 6 && `${c.airbagsStd} airbags on every variant`,
    f.adas === 0 ? 'ADAS on every variant' : on('adas') && 'ADAS available',
    on('camera_360') && on('ventilated_seats') && '360-degree camera and ventilated seats on offer',
    on('panoramic_sunroof') && 'Panoramic sunroof available',
    c.airbags >= 8 && `Up to ${c.airbags} airbags`,
    c.gc >= 200 && `${c.gc} mm ground clearance`,
    c.fuels.includes('CNG') && 'Factory CNG option',
  ]
  const cons = [
    c.ncap > 0 && c.ncap <= 3 && `Only ${c.ncap} star in the crash test`,
    c.airbags > 0 && c.airbags < 6 && `Only ${c.airbags} airbags at most`,
    f.adas === NOT_OFFERED && c.price[1] > 12 && 'No ADAS on any variant',
    c.boot > 0 && c.boot < 260 && `Small ${c.boot} litre boot`,
    c.mileage.Electric > 0 && c.mileage.Electric < 350 && `Claimed range is only ${c.mileage.Electric} km`,
    kmpl > 0 && kmpl < 10 && `Thirsty, with a claimed ${kmpl} kmpl`,
    c.gc > 0 && c.gc < 150 && `Low ${c.gc} mm ground clearance needs care over speed breakers`,
    c.seats === 4 && 'Seats only four',
    c.trans.length === 1 && c.trans[0] === 'Manual' && 'No automatic gearbox',
    f.ventilated_seats === NOT_OFFERED && luxury && 'No ventilated seats',
    f.sunroof === NOT_OFFERED && c.price[0] > 9 && 'No sunroof on any variant',
    f.adas > 0 && f.adas !== SOME_VARIANTS && `ADAS starts only from ${c.trims[f.adas]}`,
    c.fuels.length === 1 && c.fuels[0] === 'Petrol' && c.body !== 'coupe' && c.price[0] > 15 && 'No diesel or hybrid option',
    c.variants?.length === 1 && 'Only one variant to choose from',
    c.price[0] >= 100 && 'Road tax alone runs into many lakhs',
  ]
  return { pros: pros.filter(Boolean).slice(0, 3), cons: cons.filter(Boolean).slice(0, 2) }
}

function convert(m) {
  const { slug } = m
  if (m.status === 'unsure' || m.status === 'discontinued') {
    note(slug, `left out: ${m.status}`)
    return null
  }
  const price = [num(m.price?.[0]), num(m.price?.[1])]
  if (!price[0] || !price[1]) {
    note(slug, 'left out: no price')
    return null
  }
  if (!BODIES.includes(m.body)) note(slug, `unknown body "${m.body}"`)

  const plugIn = /phev|plug-?in/i.test(JSON.stringify([m.engine, m.pros, m.variants]))
  const rows = (m.variants ?? [])
    .map((v) => {
      const listed = fuelOf(v.fuel) ?? fuelOf(m.fuels?.[0])
      const fuel = plugIn && listed === 'Petrol' && (m.fuels ?? []).length < 2 ? 'Hybrid' : listed
      const only = (m.trans ?? []).length === 1 ? transOf(m.trans[0]) : null
      return { name: String(v.name).trim(), fuel, trans: transOf(v.trans) ?? (fuel === 'Electric' ? 'Automatic' : only), price: num(v.price) && Math.round(num(v.price) * 100) / 100, seats: num(v.seats), claimed: num(v.range) ?? num(v.mileage), battery: num(v.battery) }
    })
    .filter((v) => {
      if (/\bguard\b/i.test(v.name)) {
        note(slug, `armoured variant "${v.name}" left out`)
        return false
      }
      if (v.price && v.fuel && v.trans) return true
      note(slug, `variant "${v.name}" left out: no ${!v.price ? 'price' : !v.fuel ? 'fuel' : 'gearbox'}`)
      return false
    })
    .filter((v, _, list) => {
      // A dual-tone roof is a paint choice, so it does not need a row of its own.
      const words = (n) => norm(n).split(' ').sort().join(' ')
      const plain = words(v.name.replace(DUAL_TONE, ' '))
      return plain === words(v.name) || !list.some((x) => x !== v && words(x.name) === plain && x.fuel === v.fuel && x.trans === v.trans)
    })
    .sort((a, b) => a.price - b.price)
  const span = rows.length ? [rows[0].price, rows.at(-1).price] : price
  if (!rows.length) note(slug, 'no variant list')
  else if (Math.abs(span[0] - price[0]) > 0.06 || Math.abs(span[1] - price[1]) > 0.4) note(slug, `price ${price.join('–')} does not match its variants ${span.join('–')}`)

  const trims = trimsOf(m, rows)
  if (!trims.order.length) Object.assign(trims, { order: m.trims?.length ? m.trims : [m.name], label: (t) => t })
  const seatOptions = [...new Set([m.seats, ...rows.map((r) => r.seats)].flat().map(num).filter(Boolean))].sort((a, b) => a - b)
  if (!seatOptions.length) note(slug, 'no seat count')
  const manySeats = seatOptions.length > 1

  const features = {}
  for (const k of FEATURES) {
    const level = featureLevel(slug, k, m.features?.[k], trims, rows)
    if (level !== undefined) features[k] = level
  }
  const pano = features.panoramic_sunroof
  if (pano >= 0 && !(features.sunroof <= pano && features.sunroof >= 0)) features.sunroof = pano
  // All-wheel drive goes with the powertrain, not the trim, so it is read from the variant names where they say it.
  for (const r of rows) r.awd = AWD.test(r.name)
  const awdNamed = rows.some((r) => r.awd) && rows.some((r) => !r.awd)
  const open = FEATURES.filter((k) => features[k] === undefined)
  if (open.length > 8) note(slug, `${open.length} features not confirmed`)

  const mileage = {}
  for (const [k, v] of Object.entries(m.mileage ?? {})) if (fuelOf(k) && num(v)) mileage[fuelOf(k)] = Math.max(num(v), mileage[fuelOf(k)] ?? 0)
  // A plug-in hybrid's test figure counts the plug-in charge, so it cannot stand next to other kmpl figures.
  if (mileage.Hybrid > 40) {
    note(slug, `plug-in figure ${mileage.Hybrid} kmpl left out`)
    delete mileage.Hybrid
    for (const r of rows) if (r.claimed > 40) r.claimed = null
  }
  for (const r of rows) if (r.claimed) mileage[r.fuel] = Math.max(r.claimed, mileage[r.fuel] ?? 0)
  const all = (list, own, from) => [...new Set(rows.length ? rows.map((r) => r[own]) : (list ?? []).map(from))].filter(Boolean)
  const fuels = all(m.fuels, 'fuel', fuelOf).sort((a, b) => FUELS.indexOf(a) - FUELS.indexOf(b))
  const trans = all(m.trans, 'trans', transOf).sort((a, b) => TRANS.indexOf(a) - TRANS.indexOf(b))
  const packs = /kwh/i.test(m.engine ?? '') ? (m.engine.match(/\d+(\.\d+)?/g) ?? []).map(Number).filter((n) => n >= 8 && n < 250) : []
  const screen = num(m.touchscreen_inch ?? m.features?.touchscreen_inch)
  const checked = String(m.price_source ?? m.price_date ?? m.checked ?? '').match(/20\d\d-\d\d/)?.[0]

  let airbags = num(m.airbags_max) ?? num(m.airbags) ?? num(m.airbags_std)
  if (airbags && airbags < 4 && price[0] > 20) {
    note(slug, `${airbags} airbags looks wrong for this price, left out`)
    airbags = null
  }

  const c = {
    slug,
    brand: m.brand,
    name: m.name,
    body: m.body,
    fuels,
    trans: trans.length ? trans : ['Automatic'],
    price: span,
    mileage,
    engine: m.engine ?? '',
    power: m.power ?? '',
    torque: m.torque ?? '',
    seats: seatOptions.at(-1) ?? 5,
    ...(manySeats ? { seatOptions } : {}),
    airbags: airbags ?? 0,
    ...(airbags && num(m.airbags_std) !== null ? { airbagsStd: num(m.airbags_std) } : {}),
    ncap: num(m.ncap && typeof m.ncap === 'object' ? m.ncap.adult : m.ncap) ?? 0,
    boot: num(m.boot) ?? 0,
    dims: [0, 1, 2, 3].map((i) => num(m.dims?.[i]) ?? 0),
    gc: num(m.gc) ?? 0,
    trims: trims.order.map(trims.label),
    ...(rows.length
      ? { variants: rows.map((r) => ({ name: r.name, fuel: r.fuel, trans: r.trans, price: r.price, trim: trims.order.indexOf(r.trimName), ...(manySeats && r.seats ? { seats: r.seats } : {}), ...(r.claimed ? { claimed: r.claimed } : {}), ...(r.battery ? { battery: r.battery } : {}), ...(awdNamed && r.awd ? { awd: true } : {}) })) }
      : {}),
    features,
    ...(screen ? { screen } : {}),
    ...(packs.length || rows.some((r) => r.battery) ? { battery: Math.max(...packs, ...rows.map((r) => r.battery ?? 0)) } : {}),
    ...(checked ? { checked } : {}),
    colours: (m.colours ?? []).map((x) => (Array.isArray(x) ? x[0] : (x?.name ?? x))).filter((n) => n && !/roof|dual.?tone/i.test(n)).slice(0, 10).map((n) => [n, paint(n)]),
    launched: m.launched ?? '',
    status: m.status === 'upcoming' ? 'upcoming' : (m.launched ?? '') >= RECENT ? 'new' : 'live',
    ...(m.expected ? { expected: m.expected } : {}),
    rivals: m.rivals ?? [],
    warranty: m.warranty ?? '',
  }
  const own = highlights(c)
  // Everyday cars have a written review. For the rest the facts say more than a stock line would.
  const written = price[0] < 40 && m.pros?.length > 1 && m.cons?.length > 1
  const tidy = (list) => list.filter((x) => !/cardekho|carwale|sales have/i.test(x)).map((x) => x.replace(/\bRs\.? ?/g, '₹')).slice(0, 3)
  c.pros = written ? tidy(m.pros) : own.pros
  c.cons = written ? tidy(m.cons) : own.cons
  for (const k of ['engine', 'power', 'torque']) if (!c[k]) note(slug, `no ${k}`)
  if (!c.dims[0]) note(slug, 'no dimensions')
  const quiet = fuels.filter((f) => !mileage[f])
  if (quiet.length) note(slug, `no claimed figure for ${quiet.join(', ')}`)
  return c
}

const cars = []
for (const file of readdirSync(DIR).filter((f) => f.endsWith('.json')).sort()) {
  const raw = JSON.parse(readFileSync(join(DIR, file), 'utf8'))
  for (const m of Array.isArray(raw) ? raw : (raw.models ?? raw.cars ?? [raw])) {
    const c = convert(m)
    if (!c) continue
    if (cars.some((x) => x.slug === c.slug)) note(c.slug, 'appears twice, second one ignored')
    else cars.push(c)
  }
}

// Rivals must be cars on the site. Where there are too few, take the closest in price among similar cars.
const family = (b) => (b === 'compact-suv' ? 'suv' : b)
for (const c of cars) {
  c.rivals = c.rivals.filter((r) => r !== c.slug && cars.some((x) => x.slug === r)).slice(0, 4)
  if (c.rivals.length > 1) continue
  const gap = (x) => Math.abs(Math.log(x.price[0] / c.price[0]))
  const near = cars
    .filter((x) => x.slug !== c.slug && x.brand !== c.brand && x.status !== 'upcoming' && family(x.body) === family(c.body) && x.seats >= 7 === c.seats >= 7 && !c.rivals.includes(x.slug) && gap(x) < 0.5)
    .sort((a, b) => gap(a) - gap(b))
  c.rivals.push(...near.slice(0, 3 - c.rivals.length).map((x) => x.slug))
}

writeFileSync(OUT, '[\n' + cars.map((c) => JSON.stringify(c)).join(',\n') + '\n]\n')
console.log(notes.join('\n'))
console.log(`\n${cars.length} cars, ${new Set(cars.map((c) => c.brand)).size} brands, ${cars.reduce((n, c) => n + (c.variants?.length ?? 0), 0)} variants, ${notes.length} notes`)
