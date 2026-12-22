import { useState } from 'react'
import type { CarModel } from '../data/cars'
import COLOURS from '../data/colours.json'
import { CAR_IMAGES, type CarColour, type CarImage } from '../data/images'
import { BrandMark } from './BrandMark'

/** Cars whose licensed photos show the version before the latest facelift. The gallery says so. */
export const EARLIER_VERSION = new Set(['tata-nexon', 'tata-nexon-ev', 'tata-punch', 'tata-altroz', 'hyundai-alcazar', 'jeep-compass', 'mahindra-bolero'])

/** Every photo has a 640px copy next to it, for cards and thumbnails. */
export const smallSrc = (src: string) => src.replace(/\.webp$/, '-640.webp')

/** The car in each of its paints, background removed. The first one stands for the car across the site. */
export function colourImages(slug: string): CarImage[] {
  const set = (COLOURS as Record<string, { credit: string; licence: string; colours: CarColour[] }>)[slug]
  return (set?.colours ?? []).map((c) => ({
    src: `/cars/${slug}/colour-${c.file}.webp`,
    kind: 'cutout',
    alt: `Car in ${c.name}`,
    credit: set.credit,
    license: set.licence,
    source: '',
    colour: c,
  }))
}

export function imagesFor(slug: string): CarImage[] {
  const paints = colourImages(slug)
  const rest = CAR_IMAGES[slug] ?? []
  return paints.length ? [...paints, ...rest.filter((i) => i.kind !== 'cutout')] : rest
}

/** Best picture for a car: the cut-out (whole car, no background), else the first outside photo. */
export function heroImage(slug: string, prefer: 'cutout' | 'photo' = 'cutout'): CarImage | undefined {
  const all = imagesFor(slug)
  if (prefer === 'cutout') return all.find((i) => i.kind === 'cutout') ?? all[0]
  return all.find((i) => i.kind !== 'cutout' && i.kind !== 'interior') ?? all[0]
}

/**
 * The whole car, never cropped, standing on the floor of its frame. Uses the licensed photo with
 * its background removed; cars with no photo yet show the maker's logo.
 */
export default function CarPic({
  car,
  className = '',
  bare = false,
  eager = false,
  sizes = '(min-width: 1024px) 300px, 45vw',
}: {
  car: CarModel
  className?: string
  /** No grey well behind the car. */
  bare?: boolean
  eager?: boolean
  sizes?: string
}) {
  const img = heroImage(car.slug)
  const [failed, setFailed] = useState(false)
  const well = bare ? '' : 'well rounded-tile'
  if (!img || failed)
    return (
      <div className={`@container grid place-items-center overflow-hidden ${well} ${className}`}>
        <span className="grid justify-items-center gap-3 opacity-80">
          <BrandMark slug={car.brand} area={2600} className="@max-[140px]:[zoom:.5]" />
          <span className="text-sm text-fg-secondary @max-[200px]:hidden">Photo coming soon</span>
        </span>
      </div>
    )
  const cut = img.kind === 'cutout'
  return (
    <figure className={`${/\babsolute\b/.test(className) ? '' : 'relative'} isolate overflow-hidden ${well} ${className}`}>
      {cut && <span className="car-shadow absolute inset-x-[9%] bottom-[7%] -z-10 h-[9%]" aria-hidden />}
      <img
        src={img.src}
        srcSet={`${smallSrc(img.src)} 640w, ${img.src} 1400w`}
        sizes={sizes}
        alt={img.colour ? `${car.name} in ${img.colour.name}` : img.alt}
        title={img.credit}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
        className={cut ? 'absolute inset-x-[6%] bottom-[9%] top-[8%] h-[83%] w-[88%] object-contain object-bottom' : 'h-full w-full object-contain'}
      />
    </figure>
  )
}
