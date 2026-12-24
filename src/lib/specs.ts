import type { CarModel, FeatureKey, Fuel } from '../data/cars'
import { FUEL_UNIT, BODY_LABEL, NOT_OFFERED, SOME_VARIANTS } from '../data/cars'
import { seatLabel, variantsOf, type Variant } from './calc'

export type SpecValue = string | boolean
export interface SpecGroup {
  title: string
  rows: [string, SpecValue][]
}

type Group = 'Comfort & convenience' | 'Infotainment' | 'Safety' | 'Exterior & drive'

const FEATURES: [FeatureKey, string, Group][] = [
  ['auto_climate', 'Automatic climate control', 'Comfort & convenience'],
  ['rear_ac_vents', 'Rear AC vents', 'Comfort & convenience'],
  ['push_start', 'Push-button start', 'Comfort & convenience'],
  ['cruise', 'Cruise control', 'Comfort & convenience'],
  ['sunroof', 'Electric sunroof', 'Comfort & convenience'],
  ['panoramic_sunroof', 'Panoramic sunroof', 'Comfort & convenience'],
  ['wireless_charger', 'Wireless phone charger', 'Comfort & convenience'],
  ['ventilated_seats', 'Ventilated front seats', 'Comfort & convenience'],
  ['powered_driver_seat', 'Powered driver seat', 'Comfort & convenience'],
  ['wireless_aa_cp', 'Wireless Android Auto & Apple CarPlay', 'Infotainment'],
  ['connected_car', 'Connected-car app', 'Infotainment'],
  ['digital_cluster', 'Digital instrument cluster', 'Infotainment'],
  ['branded_audio', 'Premium branded audio', 'Infotainment'],
  ['hud', 'Head-up display', 'Infotainment'],
  ['esc', 'Electronic stability control', 'Safety'],
  ['isofix', 'ISOFIX child-seat mounts', 'Safety'],
  ['tpms', 'Tyre pressure monitor', 'Safety'],
  ['rear_camera', 'Rear parking camera', 'Safety'],
  ['camera_360', '360-degree camera', 'Safety'],
  ['adas', 'ADAS driver assistance', 'Safety'],
  ['led_headlamps', 'LED headlamps', 'Exterior & drive'],
  ['alloy_wheels', 'Alloy wheels', 'Exterior & drive'],
  ['awd_4x4', '4x4 or all-wheel drive', 'Exterior & drive'],
]

export const FEATURE_NAME = Object.fromEntries(FEATURES.map(([k, name]) => [k, name])) as Record<FeatureKey, string>

/**
 * Whether a variant (or, without one, any variant of the model) has a feature.
 * null means we have not been able to confirm it; "Some variants" that we know it exists but not from which one.
 */
export function featureOn(m: CarModel, v: Variant | null, key: FeatureKey): SpecValue | null {
  const from = m.features?.[key]
  if (from === undefined) return null
  if (from === NOT_OFFERED) return false
  if (!v) return true
  if (key === 'awd_4x4' && m.variants?.some((x) => x.awd)) return v.awd === true
  if (from === SOME_VARIANTS) return 'Some variants'
  return v.trim >= from
}

/** Names of the features a variant is confirmed to have. */
export const featureList = (m: CarModel, v: Variant | null) => FEATURES.filter(([k]) => featureOn(m, v, k) === true).map(([, name]) => name)

const TBA = 'To be announced'
const UNKNOWN = '—'

/** Claimed mileage or range with its unit, or a plain note while the maker has not said. */
export const claimed = (m: CarModel, fuel: Fuel = m.fuels[0]) =>
  m.mileage[fuel] ? `${m.mileage[fuel]} ${FUEL_UNIT[fuel]}` : m.status === 'upcoming' ? TBA : UNKNOWN

/** The claimed figure of one variant. Without its own figure we can only say how far the model goes at best. */
export function claimedFor(m: CarModel, v: Variant | null) {
  if (!v) return claimed(m)
  if (v.claimed) return `${v.claimed} ${FUEL_UNIT[v.fuel]}`
  const best = claimed(m, v.fuel)
  return m.mileage[v.fuel] && variantsOf(m).filter((x) => x.fuel === v.fuel).length > 1 ? `Up to ${best}` : best
}

/** The claimed figures of a model for one fuel: "521 to 679 km range" when its variants differ. */
export function claimedSpan(m: CarModel, fuel: Fuel) {
  const own = variantsOf(m).filter((v) => v.fuel === fuel)
  const known = own.map((v) => v.claimed).filter((n): n is number => Boolean(n))
  const packs = new Set(own.map((v) => v.battery).filter(Boolean)).size
  if (known.length === own.length && Math.min(...known) < Math.max(...known)) return `${Math.min(...known)} to ${Math.max(...known)} ${FUEL_UNIT[fuel]}`
  return m.mileage[fuel] && packs > 1 ? `Up to ${claimed(m, fuel)}` : claimed(m, fuel)
}

export function airbagText(m: CarModel) {
  if (!m.airbags) return UNKNOWN
  return m.airbagsStd !== undefined && m.airbagsStd < m.airbags ? `${m.airbagsStd}, up to ${m.airbags} on higher variants` : String(m.airbags)
}

export function specGroups(m: CarModel, v: Variant | null): SpecGroup[] {
  const fuel = v?.fuel ?? m.fuels[0]
  const none = m.status === 'upcoming' ? TBA : UNKNOWN
  const unit = (n: number, u: string) => (n ? `${n} ${u}` : none)
  const groups: SpecGroup[] = [
    {
      title: 'Engine & performance',
      rows: [
        ['Fuel', fuel],
        ['Engine / battery', v?.battery ? `${v.battery} kWh battery` : m.engine || none],
        ['Power', m.power || none],
        ['Torque', m.torque || none],
        ['Transmission', v ? v.trans : m.trans.join(', ')],
        [fuel === 'Electric' ? 'Claimed range' : 'Claimed mileage', claimedFor(m, v)],
        ...(m.owner && m.fuels[0] === fuel ? [['Our real-world city estimate', `${m.owner.city} ${FUEL_UNIT[fuel]}`] as [string, SpecValue]] : []),
      ],
    },
    {
      title: 'Price & basics',
      rows: [
        ['Body type', BODY_LABEL[m.body]],
        ['Seating', v?.seats ? `${v.seats} seats` : seatLabel(m)],
        ['Global / Bharat NCAP', m.ncap ? `${m.ncap} star` : 'No rating found'],
      ],
    },
  ]
  // A car that is not out yet has no confirmed equipment list.
  if (m.status !== 'upcoming') {
    const byGroup = new Map<Group, [string, SpecValue][]>()
    for (const [key, name, group] of FEATURES) {
      const on = featureOn(m, v, key)
      byGroup.set(group, [...(byGroup.get(group) ?? []), [name, on === null ? UNKNOWN : on]])
    }
    byGroup.get('Infotainment')!.unshift(['Biggest touchscreen', m.screen ? `${m.screen}-inch` : UNKNOWN])
    byGroup.get('Safety')!.unshift(['Airbags', airbagText(m)])
    for (const [title, rows] of byGroup) groups.push({ title, rows })
  }
  groups.push({
    title: 'Dimensions & capacity',
    rows: [
      ['Length', unit(m.dims[0], 'mm')],
      ['Width', unit(m.dims[1], 'mm')],
      ['Height', unit(m.dims[2], 'mm')],
      ['Wheelbase', unit(m.dims[3], 'mm')],
      ['Ground clearance', unit(m.gc, 'mm')],
      ['Boot space', unit(m.boot, 'L')],
    ],
  })
  if (m.status !== 'upcoming') groups.push({ title: 'Warranty', rows: [['Standard warranty', m.warranty || UNKNOWN]] })
  return groups
}
