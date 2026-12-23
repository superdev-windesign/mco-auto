import { Link } from 'react-router-dom'
import {
  ArrowRightIcon,
  BatteryChargingIcon,
  BoltIcon,
  BookOpenIcon,
  GaugeUpIcon,
  HeartIcon,
  LeafIcon,
  MountainIcon,
  RupeeCircleIcon,
  SettingsIcon,
  ShieldStarIcon,
  UsersIcon,
} from '@agenticuix/react'
import { sortList, type BestList } from '../data/guides'
import { useCars } from '../lib/hooks'
import CarPic, { heroImage } from './CarPic'
import IconTile, { type Hue, type IconType } from './IconTile'

const LOOK: Record<string, [IconType, Hue]> = {
  'best-cars-under-10-lakh': [RupeeCircleIcon, 'yellow'],
  'best-suv-under-15-lakh': [MountainIcon, 'orange'],
  'best-cng-cars': [LeafIcon, 'lime'],
  'best-7-seater-cars': [UsersIcon, 'violet'],
  'best-mileage-petrol-cars': [GaugeUpIcon, 'cyan'],
  'best-family-cars-under-12-lakh': [HeartIcon, 'pink'],
  'best-electric-cars': [BatteryChargingIcon, 'cyan'],
  'safest-cars-under-15-lakh': [ShieldStarIcon, 'lime'],
  'best-automatic-cars-under-10-lakh': [SettingsIcon, 'violet'],
  'best-hybrid-cars': [BoltIcon, 'yellow'],
  'best-cars-under-8-lakh': [RupeeCircleIcon, 'lime'],
  'best-cars-under-15-lakh': [RupeeCircleIcon, 'orange'],
  'best-suv-under-10-lakh': [MountainIcon, 'cyan'],
  'best-suv-under-20-lakh': [MountainIcon, 'pink'],
  'best-diesel-cars': [GaugeUpIcon, 'orange'],
  'best-automatic-suv-under-15-lakh': [SettingsIcon, 'lime'],
  'cars-with-sunroof-under-10-lakh': [HeartIcon, 'yellow'],
  'cars-with-adas-under-20-lakh': [ShieldStarIcon, 'violet'],
}

/** Ready-made shortlists, each with its own bright icon. */
export default function BestListGrid({ lists }: { lists: BestList[] }) {
  const cars = useCars()
  const shown = new Set<string>()
  return (
    <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
      {lists.map((g) => {
        const list = cars.filter(g.filter).sort(sortList(g))
        // The highest-ranked car that has a clean cut-out, and is not already shown on a tile before this one.
        const face = list.find((c) => !shown.has(c.slug) && c.status !== 'upcoming' && heroImage(c.slug)?.kind === 'cutout')
        if (face) shown.add(face.slug)
        const [icon, hue] = LOOK[g.slug] ?? [BookOpenIcon, 'cyan']
        return (
          <Link key={g.slug} to={`/guides/${g.slug}`} className="card-link group flex p-3 max-sm:items-center max-sm:gap-3 sm:flex-col sm:p-5">
            <div className="flex items-start justify-between gap-2 max-sm:contents">
              <IconTile icon={icon} hue={hue} size="lg" solid />
              {face && <CarPic car={face} bare className="shrink-0 max-sm:order-3 max-sm:h-14 max-sm:w-[92px] sm:-mr-2 sm:-mt-1 sm:h-[88px] sm:w-[150px] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />}
            </div>
            <div className="min-w-0 max-sm:flex-1 sm:contents">
            <p className="font-semibold sm:mt-4 sm:text-lg leading-snug transition-colors duration-200 group-hover:text-accent-700">{g.title}</p>
            <p className="mt-1.5 text-sm text-fg-secondary max-sm:hidden">{g.blurb}</p>
            <p className="mt-auto flex items-center gap-1.5 pt-0.5 text-sm sm:pt-4 font-medium text-accent-700">
              {list.length} cars
              <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
            </p>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
