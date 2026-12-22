import { useEffect, useState } from 'react'
import { Button, CameraIcon, ChevronLeftIcon, ChevronRightIcon } from '@agenticuix/react'
import type { CarModel } from '../data/cars'
import { EARLIER_VERSION, imagesFor, smallSrc } from './CarPic'

const KIND_LABEL: Record<string, string> = {
  hero: 'Exterior',
  exterior: 'Exterior',
  side: 'Side',
  rear: 'Rear',
  interior: 'Interior',
  cutout: 'Studio',
}

/** Big photo viewer for a car page: main image, thumbnails, keyboard arrows, credit on every photo. */
export default function Gallery({ car }: { car: CarModel }) {
  const all = imagesFor(car.slug)
  const [i, setI] = useState(0)
  const [full, setFull] = useState(false)
  const n = all.length
  useEffect(() => setI(0), [car.slug])
  useEffect(() => {
    if (!full) return
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFull(false)
      if (e.key === 'ArrowRight') setI((x) => (x + 1) % n)
      if (e.key === 'ArrowLeft') setI((x) => (x + n - 1) % n)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [full, n])
  if (!n) return null
  const img = all[Math.min(i, n - 1)]
  const cut = img.kind === 'cutout'
  const main = (
    <div className={`relative overflow-hidden rounded-tile ${cut ? 'bg-gradient-to-b from-sunken to-surface' : 'bg-sunken'} ${full ? 'h-[78vh]' : 'aspect-[16/10]'}`}>
      <img key={img.src} src={img.src} alt={img.alt} className={`rise h-full w-full ${cut || full ? 'object-contain' : 'object-cover'} ${cut ? 'p-[5%]' : ''}`} />
      <span className="absolute left-3 top-3 rounded-chip bg-surface/85 px-2 py-0.5 text-xs font-medium text-fg-secondary backdrop-blur">
        {KIND_LABEL[img.kind] ?? 'Photo'} · {i + 1}/{n}
        {EARLIER_VERSION.has(car.slug) && ' · Earlier version shown'}
      </span>
      {n > 1 && (
        <>
          <span className="absolute left-2 top-1/2 -translate-y-1/2">
            <Button variant="secondary" size="sm" iconOnly leadingIcon={ChevronLeftIcon} aria-label="Previous photo" onPress={() => setI((x) => (x + n - 1) % n)} />
          </span>
          <span className="absolute right-2 top-1/2 -translate-y-1/2">
            <Button variant="secondary" size="sm" iconOnly leadingIcon={ChevronRightIcon} aria-label="Next photo" onPress={() => setI((x) => (x + 1) % n)} />
          </span>
        </>
      )}
      <a href={img.source} target="_blank" rel="noreferrer" className="absolute bottom-2 right-2 max-w-[85%] truncate rounded-chip bg-surface/85 px-2 py-0.5 text-[11px] text-fg-tertiary backdrop-blur transition-colors duration-200 hover:text-fg" title={`${img.credit} (${img.license})`}>
        {img.credit}
      </a>
    </div>
  )
  return (
    <div className="grid gap-2">
      {main}
      <div className="flex items-center gap-2">
        <div className="scroll-x !gap-2 !pb-1 min-w-0 flex-1">
          {all.map((p, k) => (
            <button
              key={p.src}
              type="button"
              onClick={() => setI(k)}
              aria-label={`Show photo ${k + 1}`}
              aria-pressed={k === i}
              className={`h-14 w-20 overflow-hidden rounded-[10px] border-2 bg-sunken transition-[border-color,opacity] duration-200 ${k === i ? 'border-accent-600' : 'border-transparent opacity-70 hover:opacity-100'}`}
            >
              <img src={smallSrc(p.src)} alt="" loading="lazy" className={`h-full w-full ${p.kind === 'cutout' ? 'object-contain p-1' : 'object-cover'}`} />
            </button>
          ))}
        </div>
        <Button variant="tertiary" size="sm" leadingIcon={CameraIcon} onPress={() => setFull(true)}>
          View large
        </Button>
      </div>
      {full && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-fg/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`${car.name} photos`} onClick={(e) => e.target === e.currentTarget && setFull(false)}>
          <div className="w-full max-w-[1200px] rounded-dialog bg-surface p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <p className="font-semibold text-fg">{car.name} photos</p>
              <Button variant="secondary" size="sm" onPress={() => setFull(false)}>
                Close
              </Button>
            </div>
            {main}
          </div>
        </div>
      )}
    </div>
  )
}
