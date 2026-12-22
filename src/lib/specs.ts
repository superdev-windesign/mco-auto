import type { CarModel } from '../data/cars'
import { FUEL_UNIT, BODY_LABEL, type Fuel } from '../data/cars'
import type { Variant } from './calc'

export type SpecValue = string | boolean
export interface SpecGroup {
  title: string
  rows: [string, SpecValue][]
}

interface Feat {
  name: string
  group: 'Comfort & convenience' | 'Infotainment' | 'Safety' | 'Exterior & lighting'
  tier: number
  minPrice?: number
}

const FEATURES: Feat[] = [
  { name: 'Power steering', group: 'Comfort & convenience', tier: 0 },
  { name: 'Power windows (all)', group: 'Comfort & convenience', tier: 0.2 },
  { name: 'Keyless entry', group: 'Comfort & convenience', tier: 0.2 },
  { name: 'Automatic climate control', group: 'Comfort & convenience', tier: 0.5 },
  { name: 'Rear AC vents', group: 'Comfort & convenience', tier: 0.4 },
  { name: 'Push-button start', group: 'Comfort & convenience', tier: 0.55 },
  { name: 'Cruise control', group: 'Comfort & convenience', tier: 0.6, minPrice: 7 },
  { name: 'Electric sunroof', group: 'Comfort & convenience', tier: 0.7, minPrice: 7.5 },
  { name: 'Panoramic sunroof', group: 'Comfort & convenience', tier: 0.95, minPrice: 12 },
  { name: 'Wireless phone charger', group: 'Comfort & convenience', tier: 0.75 },
  { name: 'Ventilated front seats', group: 'Comfort & convenience', tier: 0.9, minPrice: 9 },
  { name: 'Powered driver seat', group: 'Comfort & convenience', tier: 0.95, minPrice: 14 },
  { name: 'Touchscreen infotainment', group: 'Infotainment', tier: 0.25 },
  { name: 'Wireless Android Auto & Apple CarPlay', group: 'Infotainment', tier: 0.4 },
  { name: 'Steering-mounted controls', group: 'Infotainment', tier: 0.25 },
  { name: 'Connected-car app', group: 'Infotainment', tier: 0.7 },
  { name: 'Digital instrument cluster', group: 'Infotainment', tier: 0.65 },
  { name: 'Premium branded audio', group: 'Infotainment', tier: 0.9, minPrice: 8 },
  { name: 'Head-up display', group: 'Infotainment', tier: 1, minPrice: 9 },
  { name: 'ABS with EBD', group: 'Safety', tier: 0 },
  { name: 'ISOFIX child-seat mounts', group: 'Safety', tier: 0 },
  { name: 'Rear parking sensors', group: 'Safety', tier: 0 },
  { name: 'Electronic stability control', group: 'Safety', tier: 0.3 },
  { name: 'Hill-hold assist', group: 'Safety', tier: 0.3 },
  { name: 'Rear parking camera', group: 'Safety', tier: 0.45 },
  { name: 'Tyre pressure monitor', group: 'Safety', tier: 0.6 },
  { name: '360-degree camera', group: 'Safety', tier: 0.95, minPrice: 9.5 },
  { name: 'Level-2 ADAS', group: 'Safety', tier: 1, minPrice: 12 },
  { name: 'LED DRLs', group: 'Exterior & lighting', tier: 0.3 },
  { name: 'LED projector headlamps', group: 'Exterior & lighting', tier: 0.6 },
  { name: 'Alloy wheels', group: 'Exterior & lighting', tier: 0.5 },
  { name: 'Roof rails', group: 'Exterior & lighting', tier: 0.5 },
  { name: 'Rear wiper & defogger', group: 'Exterior & lighting', tier: 0.4 },
]

export function hasFeature(m: CarModel, v: Variant | null, f: Feat) {
  const lux = m.price[0] >= 40
  if (lux) return f.name !== 'Roof rails' || m.body.includes('suv')
  if (f.name === 'Roof rails' && !(m.body.includes('suv') || m.body === 'muv')) return false
  if (f.minPrice && m.price[1] < f.minPrice) return false
  const tier = v ? v.tier : 1
  return tier >= f.tier
}

export function featureList(m: CarModel, v: Variant | null) {
  return FEATURES.filter((f) => hasFeature(m, v, f)).map((f) => f.name)
}

const screen = (m: CarModel, tier: number) =>
  m.price[0] >= 40 ? '14.9-inch' : tier < 0.25 ? '—' : tier < 0.5 ? '7-inch' : m.price[1] > 12 && tier > 0.7 ? '10.25-inch' : '9-inch'

const TBA = 'To be announced'

/** Claimed mileage or range with its unit, or a plain note while the maker has not said. */
export const claimed = (m: CarModel, fuel: Fuel = m.fuels[0]) => (m.mileage[fuel] ? `${m.mileage[fuel]} ${FUEL_UNIT[fuel]}` : TBA)

export function specGroups(m: CarModel, v: Variant | null): SpecGroup[] {
  const tier = v ? v.tier : 1
  const fuel = v?.fuel ?? m.fuels[0]
  const groups: SpecGroup[] = [
    {
      title: 'Engine & performance',
      rows: [
        ['Fuel', fuel],
        ['Engine / battery', m.engine],
        ['Power', m.power],
        ['Torque', m.torque],
        ['Transmission', v ? v.trans : m.trans.join(', ')],
        [fuel === 'Electric' ? 'Claimed range' : 'Claimed mileage', claimed(m, fuel)],
        ...(m.owner && m.fuels[0] === fuel ? [['Our real-world city estimate', `${m.owner.city} ${FUEL_UNIT[fuel]}`] as [string, SpecValue]] : []),
      ],
    },
    {
      title: 'Price & basics',
      rows: [
        ['Body type', BODY_LABEL[m.body]],
        ['Seating', `${m.seats} seats`],
        ['Global / Bharat NCAP', m.ncap ? `${m.ncap} star` : 'Not tested'],
      ],
    },
  ]
  const byGroup = new Map<string, [string, SpecValue][]>()
  for (const f of FEATURES) {
    if (!byGroup.has(f.group)) byGroup.set(f.group, [])
    byGroup.get(f.group)!.push([f.name, hasFeature(m, v, f)])
  }
  byGroup.get('Infotainment')!.unshift(['Screen size', screen(m, tier)])
  byGroup.get('Safety')!.unshift(['Airbags', String(m.price[0] >= 40 ? m.airbags : tier >= 0.6 ? m.airbags : Math.min(m.airbags, 6))])
  // A car that is not out yet has no confirmed equipment list.
  if (m.status !== 'upcoming') for (const [title, rows] of byGroup) groups.push({ title, rows })
  groups.push({
    title: 'Dimensions & capacity',
    rows: [
      ['Length', `${m.dims[0]} mm`],
      ['Width', `${m.dims[1]} mm`],
      ['Height', `${m.dims[2]} mm`],
      ['Wheelbase', `${m.dims[3]} mm`],
      ['Ground clearance', m.gc ? `${m.gc} mm` : TBA],
      ['Boot space', m.boot ? `${m.boot} L` : TBA],
    ],
  })
  if (m.status !== 'upcoming') groups.push({ title: 'Warranty', rows: [['Standard warranty', m.warranty]] })
  return groups
}

/** Whether the best variant of a model offers a named feature (used by the car finder). */
export function hasFeatureByName(m: CarModel, name: string) {
  const f = FEATURES.find((x) => x.name === name)
  return f ? hasFeature(m, null, f) : false
}
