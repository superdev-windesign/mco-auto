// The comparison report: a PDF made in the visitor's browser from the same numbers as the Compare page.
// This file and the PDF library load only when someone asks for a report.
import type { ReactNode } from 'react'
import { Document, Font, Image, Page, Path, StyleSheet, Svg, Text, View, pdf } from '@react-pdf/renderer'
import logo from '../../public/brand/motorcosmo-logo.svg?raw'
import { heroImage } from '../components/CarPic'
import { brandBySlug } from '../data/brands'
import { emi, evTax, onRoad } from '../lib/calc'
import { cellText, compareCars, isBest, winnerText, type Comparison, type Pick, type Section } from '../lib/compare'
import { inr, lakh } from '../lib/format'
import regular from './fonts/Inter-Regular.ttf?url'
import semibold from './fonts/Inter-SemiBold.ttf?url'

Font.register({ family: 'Inter', fonts: [{ src: regular, fontWeight: 400 }, { src: semibold, fontWeight: 600 }] })
// Whole words only: no hyphens inside car names.
Font.registerHyphenationCallback((w) => [w])

// The site's own colours, as hex because a PDF has no design tokens. // reuse-ok: PDF
const C = { ink: '#0d1b2a', soft: '#4d5b6b', line: '#e1e6ec', well: '#f3f5f8', accent: '#0a6fab', tint: '#e9f4fb', good: '#2c6e10', goodBg: '#e6f6dc', bad: '#a4262c', badBg: '#fdeaea' }
const LOGO = /\sd="([^"]+)"/.exec(logo)![1]

const s = StyleSheet.create({
  page: { fontFamily: 'Inter', fontSize: 9, lineHeight: 1.4, color: C.ink, paddingTop: 72, paddingBottom: 54, paddingHorizontal: 36 },
  head: { position: 'absolute', top: 26, left: 36, right: 36, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: C.line, paddingBottom: 10 },
  foot: { position: 'absolute', bottom: 22, left: 36, right: 36, flexDirection: 'row', justifyContent: 'space-between', fontSize: 7.5, color: C.soft },
  h1: { fontSize: 25, fontWeight: 600, lineHeight: 1.15 },
  h2: { fontSize: 15, fontWeight: 600, lineHeight: 1.25 },
  h3: { fontSize: 10.5, fontWeight: 600 },
  soft: { color: C.soft },
  bold: { fontWeight: 600 },
  card: { borderWidth: 1, borderColor: C.line, borderRadius: 10 },
  row: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.line, minHeight: 21, alignItems: 'stretch' },
  cell: { flex: 1, paddingVertical: 5, paddingHorizontal: 8, justifyContent: 'center' },
})

type Car = Comparison['data'][number]
type Pics = (string | undefined)[]

const labelWidth = (n: number) => (n > 2 ? 118 : 160)

function Frame({ title, names, children }: { title: string; names: string; children: ReactNode }) {
  return (
    <Page size="A4" style={s.page}>
      <View style={s.head} fixed>
        <Svg viewBox="160 290 1220 420" style={{ width: 84, height: 29 }}><Path d={LOGO} fill={C.ink} fillRule="evenodd" /></Svg>
        <Text style={s.soft}>{names}</Text>
      </View>
      <Text style={s.h2}>{title}</Text>
      {children}
      <Foot />
    </Page>
  )
}

function Foot() {
  return (
    <View style={s.foot} fixed>
      <Text>motorcosmo.in</Text>
      <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </View>
  )
}

function CarHead({ data, fixed = false }: { data: Car[]; fixed?: boolean }) {
  return (
    <View fixed={fixed} style={{ flexDirection: 'row', backgroundColor: C.well, borderRadius: 6 }}>
      <View style={{ width: labelWidth(data.length), padding: 8 }} />
      {data.map((d) => (
        <View key={d.variant.id} style={s.cell}>
          <Text style={s.bold}>{d.car.name}</Text>
          <Text style={[s.soft, { fontSize: 7.5 }]}>{d.variant.name}</Text>
        </View>
      ))}
    </View>
  )
}

/** One table row. `best` columns get a green tint, and "Best" in words so it also works in black and white. */
function Line({ label, cells, n, best = [], strong = false }: { label: string; cells: string[]; n: number; best?: boolean[]; strong?: boolean }) {
  return (
    <View style={s.row} wrap={false}>
      <View style={{ width: labelWidth(n), paddingVertical: 5, paddingHorizontal: 8, justifyContent: 'center' }}><Text style={strong ? s.bold : s.soft}>{label}</Text></View>
      {cells.map((c, i) => (
        <View key={i} style={[s.cell, best[i] ? { backgroundColor: C.goodBg } : {}]}>
          <Text style={strong || best[i] ? s.bold : {}}>{c}{best[i] ? <Text style={{ color: C.good, fontSize: 7.5 }}>{'  Best'}</Text> : ''}</Text>
        </View>
      ))}
    </View>
  )
}

function SectionTable({ section, n }: { section: Section; n: number }) {
  const [first, ...rest] = section.rows
  const line = (r: Section['rows'][number]) => <Line key={r.label} label={r.label} n={n} cells={r.values.map((v) => cellText(r, v))} best={r.values.map((_, i) => isBest(r, i))} />
  return (
    <View style={{ marginTop: 14 }}>
      {/* The heading stays with its first row when the page ends. */}
      <View wrap={false}>
        <Text style={[s.h3, { marginBottom: 5, paddingLeft: 8 }]}>{section.title}</Text>
        {line(first)}
      </View>
      {rest.map(line)}
    </View>
  )
}

const CHECKS: [string, string[]][] = [
  ['Before you book', [
    'Ask for a written on-road quote with every charge on its own line.',
    'Remove accessories, coating and extended warranty you did not ask for. They are optional.',
    'Get an insurance quote from outside too. You do not have to buy it from the dealer.',
    'Ask the delivery date and whether the price can change before then.',
  ]],
  ['On the test drive', [
    'Drive the exact variant you plan to buy, with your family in it.',
    'Try a bad road, a steep parking ramp and a U-turn.',
    'Check the view behind, the headlamps and the AC at the back.',
    'Sit in every seat for five minutes and load the bags you usually carry.',
  ]],
  ['On delivery day', [
    'Match the chassis and engine number with your papers.',
    'Check the month and year of manufacture.',
    'Look at paint, panel gaps and glass in daylight before registration.',
    'Test every switch, both keys, the spare wheel and the charger or toolkit.',
  ]],
]

function Report({ cmp, pics, name, date }: { cmp: Comparison; pics: Pics; name: string; date: string }) {
  const { data, sections, quick, state } = cmp
  const n = data.length
  const names = data.map((d) => d.car.name).join(' vs ')
  const wins = data.map((d) => quick.filter(([, , , w]) => w === d).map(([k]) => k))
  const roads = data.map((d) => onRoad(d.variant.price, d.variant.fuel, state.code))
  const evAsk = data.some((d) => d.variant.fuel === 'Electric') ? evTax(state).ask : undefined
  const local = roads[0].local ? roads[0].localLabel ?? 'Local charges' : ''
  const maxTotal = Math.max(...data.map((d) => d.own.total))
  const years = [3, 5, 7]
  const parts: [string, (d: Car) => number, string][] = [
    ['Fuel or charging', (d) => d.own.fuelCost, C.accent],
    ['Service and tyres', (d) => d.own.service + d.own.tyres, '#5bb7e4'],
    ['Insurance', (d) => d.own.insurance, '#8fd06b'],
    ['Loss in value', (d) => d.own.depreciation, '#c3ccd6'],
  ]
  return (
    <Document title={`${names}: comparison report`} author="Motor Cosmo" creator="Motor Cosmo" producer="Motor Cosmo">
      {/* Cover */}
      <Page size="A4" style={[s.page, { paddingTop: 36 }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Svg viewBox="160 290 1220 420" style={{ width: 116, height: 40 }}><Path d={LOGO} fill={C.ink} fillRule="evenodd" /></Svg>
          <View style={{ alignItems: 'flex-end' }}>
            {name ? <Text style={s.bold}>Prepared for {name}</Text> : null}
            <Text style={s.soft}>{date}, prices for {state.name}</Text>
          </View>
        </View>
        <Text style={{ marginTop: 30, color: C.accent, fontWeight: 600, fontSize: 10 }}>Comparison report</Text>
        <Text style={[s.h1, { marginTop: 4, fontSize: n > 2 ? 21 : 25 }]}>{names}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 18 }}>
          {data.map((d, i) => (
            <View key={d.variant.id} style={[s.card, { width: n === 3 ? 166 : 255.5, padding: 6 }]} wrap={false}>
              <View style={{ height: n === 3 ? 92 : n > 2 ? 98 : 158, backgroundColor: C.well, borderRadius: 6, padding: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
                {pics[i] ? <Image src={pics[i]} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <Text style={[s.soft, { fontSize: 13, marginBottom: 46 }]}>{brandBySlug(d.car.brand)?.name}</Text>}
              </View>
              <View style={{ padding: 7 }}>
                <Text style={[s.soft, { fontSize: 8 }]}>{brandBySlug(d.car.brand)?.name}</Text>
                <Text style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.25 }}>{d.car.name}</Text>
                <Text style={s.soft}>{d.variant.name}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 7, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 7 }}>
                  <View><Text style={[s.soft, { fontSize: 7.5 }]}>Ex-showroom</Text><Text style={[s.bold, { fontSize: 10.5 }]}>{lakh(d.variant.price)}</Text></View>
                  <View style={{ alignItems: 'flex-end' }}><Text style={[s.soft, { fontSize: 7.5 }]}>On-road, estimated</Text><Text style={[s.bold, { fontSize: 10.5 }]}>{lakh(d.o.total / 100000)}</Text></View>
                </View>
              </View>
            </View>
          ))}
        </View>
        <Text style={[s.h2, { marginTop: 22 }]}>Quick take</Text>
        <View style={{ marginTop: 6 }}>
          {quick.map(([k, , , w]) => (
            <View key={k} style={[s.row, { alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2, minHeight: 24 }]} wrap={false}>
              <Text style={s.soft}>{k}</Text>
              <Text style={s.bold}>{winnerText(w)}</Text>
            </View>
          ))}
        </View>
        <Foot />
      </Page>

      {/* Money */}
      <Frame title="What you will really pay" names={names}>
        <Text style={[s.soft, { marginTop: 3, marginBottom: 10 }]}>On-road price in {state.name}, charge by charge. Insurance and handling differ from dealer to dealer.</Text>
        <CarHead data={data} />
        <Line n={n} label="Ex-showroom price" cells={roads.map((o) => inr(o.ex))} />
        <Line n={n} label="Road tax (RTO)" cells={roads.map((o) => `${inr(o.roadTax)} (${o.taxRate}%)`)} />
        <Line n={n} label="Registration and plates" cells={roads.map((o) => inr(o.reg))} />
        <Line n={n} label="Insurance, first year" cells={roads.map((o) => inr(o.insurance))} />
        {roads.some((o) => o.tcs) && <Line n={n} label="TCS, back in your tax return" cells={roads.map((o) => (o.tcs ? inr(o.tcs) : 'Not charged'))} />}
        <Line n={n} label="FASTag" cells={roads.map((o) => inr(o.fastag))} />
        {local ? <Line n={n} label={local} cells={roads.map((o) => inr(o.local))} /> : null}
        <Line n={n} strong label="On-road price" cells={roads.map((o) => inr(o.total))} best={data.map((d) => quick[0][3] === d)} />
        {evAsk && <Text style={[s.soft, { marginTop: 6 }]}>EV road tax in {state.name}: {evAsk} Ask the dealer for a quote that shows this line.</Text>}

        <Text style={[s.h2, { marginTop: 24 }]}>Monthly EMI</Text>
        <Text style={[s.soft, { marginTop: 3, marginBottom: 10 }]}>With 20% of the on-road price paid upfront and 9% interest a year.</Text>
        <CarHead data={data} />
        <Line n={n} label="Down payment" cells={roads.map((o) => inr(o.total * 0.2))} />
        {years.map((y) => <Line key={y} n={n} label={`${y} years`} cells={roads.map((o) => `${inr(emi(o.total * 0.8, 9, y * 12))} a month`)} />)}

        <View wrap={false}>
          <Text style={[s.h2, { marginTop: 24 }]}>Cost over 5 years</Text>
          <Text style={[s.soft, { marginTop: 3 }]}>At 12,000 km a year. Loss in value is what the car is worth less when you sell it.</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 9 }}>
            {parts.map(([k, , c]) => (
              <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: c }} /><Text style={s.soft}>{k}</Text></View>
            ))}
          </View>
          {data.map((d) => (
            <View key={d.variant.id} style={{ marginTop: 11 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={s.bold}>{d.car.name}</Text>
                <Text><Text style={s.bold}>{inr(d.own.total)}</Text><Text style={s.soft}>{`, ₹${d.own.perKm.toFixed(1)} a km`}</Text></Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 1.5, marginTop: 4, height: 12, width: `${(d.own.total / maxTotal) * 100}%` }}>
                {parts.map(([k, f, c]) => <View key={k} style={{ flexGrow: f(d), flexBasis: 0, backgroundColor: c, borderRadius: 2 }} />)}
              </View>
              <Text style={[s.soft, { fontSize: 7.5, marginTop: 3 }]}>{parts.map(([k, f]) => `${k} ${lakh(f(d) / 100000)}`).join(', ')}</Text>
            </View>
          ))}
        </View>
      </Frame>

      {/* Everything side by side */}
      <Frame title="Full comparison" names={names}>
        <View style={{ height: 10 }} />
        <CarHead data={data} fixed />
        {sections.filter((x) => x.title !== 'Price' && !x.title.startsWith('5-year')).map((x) => <SectionTable key={x.title} section={x} n={n} />)}
        <Text style={[s.soft, { marginTop: 10, fontSize: 7.5 }]}>A dash means we could not confirm it. "Some variants" means the car offers it, so ask the dealer from which variant.</Text>
      </Frame>

      {/* Which one is for you */}
      <Frame title="Which one is for you?" names={names}>
        {data.map((d, i) => (
          <View key={d.variant.id} style={[s.card, { padding: 13, marginTop: 11 }]} wrap={false}>
            <Text style={{ fontSize: 12.5, fontWeight: 600 }}>{brandBySlug(d.car.brand)?.name} {d.car.name}</Text>
            {wins[i].length > 0 && <Text style={{ marginTop: 2, color: C.accent, fontWeight: 600 }}>{wins[i].join(', ')}</Text>}
            <View style={{ flexDirection: 'row', gap: 16, marginTop: 9 }}>
              {([['What we like', d.car.pros, C.good, C.goodBg, '+'], ['What could be better', d.car.cons, C.bad, C.badBg, '–']] as const).map(([t, list, ink, bg, mark]) => (
                <View key={t} style={{ flex: 1 }}>
                  <Text style={[s.bold, { marginBottom: 4 }]}>{t}</Text>
                  {list.map((p) => (
                    <View key={p} style={{ flexDirection: 'row', gap: 6, marginBottom: 4 }}>
                      <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: ink, fontWeight: 600, fontSize: 8, lineHeight: 1 }}>{mark}</Text></View>
                      <Text style={{ flex: 1 }}>{p}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </View>
        ))}
      </Frame>

      {/* Take it to the showroom */}
      <Frame title="Take this to the showroom" names={names}>
        {CHECKS.map(([t, list]) => (
          <View key={t} style={{ marginTop: 14 }} wrap={false}>
            <Text style={[s.h3, { marginBottom: 5 }]}>{t}</Text>
            {list.map((x) => (
              <View key={x} style={{ flexDirection: 'row', gap: 8, marginBottom: 5 }}>
                <View style={{ width: 10, height: 10, borderWidth: 1, borderColor: C.soft, borderRadius: 3, marginTop: 1 }} />
                <Text style={{ flex: 1 }}>{x}</Text>
              </View>
            ))}
          </View>
        ))}
        <View wrap={false} style={{ marginTop: 16 }}>
          <Text style={s.h3}>Dealer quotes</Text>
          <Text style={[s.soft, { marginBottom: 8 }]}>Write down what each dealer offers, so you can compare the final price.</Text>
          <CarHead data={data} />
          {['Dealer name and phone', 'On-road price', 'Discount and exchange bonus', 'Delivery date', 'How it felt to drive'].map((x) => (
            <View key={x} style={[s.row, { minHeight: 30, alignItems: 'center' }]}>
              <Text style={[s.soft, { width: labelWidth(n), paddingHorizontal: 8 }]}>{x}</Text>
              {data.map((d) => <View key={d.variant.id} style={[s.cell, { borderLeftWidth: 1, borderLeftColor: C.line, alignSelf: 'stretch' }]} />)}
            </View>
          ))}
        </View>
        <Text style={[s.soft, { marginTop: 18, fontSize: 7.5 }]}>
          About these numbers: ex-showroom prices are indicative and can change. On-road, EMI and 5-year figures are our estimates. Mileage figures marked claimed are lab-test results from the carmaker. Please confirm the final price, features and offers with the dealer. Motor Cosmo is not affiliated with any carmaker.
        </Text>
      </Frame>
    </Document>
  )
}

/** The PDF format cannot hold webp, so each photo is redrawn as a PNG no larger than it prints. */
async function picture(slug: string) {
  const img = heroImage(slug)
  if (!img) return undefined
  try {
    const el = new window.Image()
    el.src = img.src
    await el.decode()
    const k = Math.min(1, 1000 / el.naturalWidth)
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(el.naturalWidth * k), height: Math.round(el.naturalHeight * k) })
    canvas.getContext('2d')!.drawImage(el, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/png')
  } catch {
    return undefined
  }
}

export async function makeReport(items: Pick[], stateCode: string, userName: string) {
  const cmp = compareCars(items, stateCode)
  const pics = await Promise.all(items.map((i) => picture(i.car.slug)))
  // The report's font has Latin letters only, so a name in another script is left out rather than shown as boxes.
  const name = /^[\u0020-\u017f]+$/.test(userName) ? userName : ''
  const date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  const blob = await pdf(<Report cmp={cmp} pics={pics} name={name} date={date} />).toBlob()
  return { blob, file: `motor-cosmo-${items.map((i) => i.car.slug).join('-vs-')}.pdf` }
}
