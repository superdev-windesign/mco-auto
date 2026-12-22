import { useState } from 'react'
import type { CarModel } from '../data/cars'
import { CAR_IMAGES, type CarImage } from '../data/images'
import CarArt from './CarArt'

export function imagesFor(slug: string): CarImage[] {
  return CAR_IMAGES[slug] ?? []
}

/** Best "hero" picture for a car: a cutout first (it sits on any surface), else the first photo. */
export function heroImage(slug: string, prefer: 'cutout' | 'photo' = 'photo'): CarImage | undefined {
  const all = imagesFor(slug)
  if (prefer === 'cutout') return all.find((i) => i.kind === 'cutout') ?? all[0]
  return all.find((i) => i.kind !== 'cutout' && i.kind !== 'interior') ?? all[0]
}

/**
 * A car picture: the licensed photo when we have one, otherwise the original MCO outline.
 * Photos fill their frame (cover); cutouts and outlines sit whole on the surface (contain).
 */
export default function CarPic({
  car,
  className = '',
  prefer = 'photo',
  rounded = true,
  showCredit = false,
  eager = false,
}: {
  car: CarModel
  className?: string
  prefer?: 'cutout' | 'photo'
  rounded?: boolean
  showCredit?: boolean
  eager?: boolean
}) {
  const img = heroImage(car.slug, prefer)
  const [failed, setFailed] = useState(false)
  if (!img || failed)
    return (
      <div className={`grid place-items-center bg-sunken ${rounded ? 'rounded-tile' : ''} ${className}`}>
        <CarArt body={car.body} color={car.colours[0]?.[1]} className="w-[82%]" label={car.name} />
      </div>
    )
  const cut = img.kind === 'cutout'
  return (
    <figure className={`${/\babsolute\b/.test(className) ? '' : 'relative'} overflow-hidden ${cut ? 'bg-gradient-to-b from-sunken to-surface' : 'bg-sunken'} ${rounded ? 'rounded-tile' : ''} ${className}`}>
      <img
        src={img.src}
        alt={img.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
        className={`h-full w-full ${cut ? 'object-contain p-[6%] drop-shadow-[0_14px_14px_rgb(13_27_42/0.18)]' : 'object-cover'}`}
      />
      {showCredit && (
        <figcaption className="absolute bottom-1.5 right-2 max-w-[90%] truncate rounded-chip bg-surface/80 px-1.5 py-0.5 text-[10px] text-fg-tertiary backdrop-blur" title={img.credit}>
          {img.credit}
        </figcaption>
      )}
    </figure>
  )
}
