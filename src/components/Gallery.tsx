import { useEffect, useState } from 'react'
import { Dialog, ExpandIcon, IconButton, ChevronLeftIcon, ChevronRightIcon, Modal } from '@agenticuix/react'
import type { CarModel } from '../data/cars'
import type { CarColour } from '../data/images'
import { Radio, RadioGroup } from 'react-aria-components'
import { EARLIER_VERSION, imagesFor, smallSrc } from './CarPic'

const KIND_LABEL: Record<string, string> = {
  hero: 'Exterior',
  exterior: 'Exterior',
  side: 'Side',
  rear: 'Rear',
  interior: 'Interior',
  cutout: 'Full car',
}

/** Photo viewer for a car page: the cut-out car first, then every photo, whole and with its credit. */
export default function Gallery({ car }: { car: CarModel }) {
  const all = [...imagesFor(car.slug)].sort((a, b) => Number(b.kind === 'cutout') - Number(a.kind === 'cutout'))
  const [i, setI] = useState(0)
  const [full, setFull] = useState(false)
  const n = all.length
  const paints = all.filter((p) => p.colour)
  const photos = all.filter((p) => !p.colour)
  useEffect(() => setI(0), [car.slug])
  if (!n) return null
  const img = all[Math.min(i, n - 1)]
  const cut = img.kind === 'cutout'
  const step = (d: number) => setI((x) => (x + n + d) % n)
  const view = (big: boolean) => (
    <div
      className={`relative isolate overflow-hidden rounded-tile ${cut ? 'well' : 'bg-sunken'} ${big ? 'h-[72vh]' : 'aspect-[16/10]'}`}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
    >
      {cut ? (
        <span className="car-shadow absolute inset-x-[9%] bottom-[9%] -z-10 h-[8%]" aria-hidden />
      ) : (
        <img src={smallSrc(img.src)} alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover opacity-60 blur-xl" />
      )}
      <img
        key={img.src}
        src={img.src}
        alt={img.colour ? `${car.name} in ${img.colour.name}` : img.alt}
        className={`rise ${cut ? 'absolute inset-x-[5%] bottom-[12%] h-[80%] w-[90%] object-contain object-bottom' : 'h-full w-full object-contain'}`}
      />
      {photos.length > (paints.length ? 0 : 1) && (
        <>
          <span className="absolute left-3 top-1/2 -translate-y-1/2">
            <IconButton icon={ChevronLeftIcon} aria-label="Previous photo" onClick={() => step(-1)} />
          </span>
          <span className="absolute right-3 top-1/2 -translate-y-1/2">
            <IconButton icon={ChevronRightIcon} aria-label="Next photo" onClick={() => step(1)} />
          </span>
        </>
      )}
      {!big && (
        <span className="absolute right-3 top-3">
          <IconButton icon={ExpandIcon} aria-label="View large" onClick={() => setFull(true)} />
        </span>
      )}
    </div>
  )
  const caption = (
    <p className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-1 text-xs text-fg-secondary">
      <span>
        {img.colour ? img.colour.name : `${KIND_LABEL[img.kind] ?? 'Photo'}, ${i + 1 - paints.length} of ${photos.length}`}
        {!img.colour && EARLIER_VERSION.has(car.slug) && '. Earlier version shown'}
      </span>
      {img.source ? (
        <a href={img.source} target="_blank" rel="noreferrer" className="min-w-0 max-w-full truncate transition-colors duration-200 hover:text-fg" title={`${img.credit} (${img.license})`}>
          {img.credit}
        </a>
      ) : (
        <span title={img.license}>{img.credit}</span>
      )}
    </p>
  )
  return (
    <div className="grid gap-3">
      {view(false)}
      {caption}
      {paints.length > 1 && <Paints list={paints.map((p) => p.colour!)} value={img.colour?.file ?? null} onChange={(f) => setI(all.findIndex((p) => p.colour?.file === f))} />}
      {photos.length > (paints.length ? 0 : 1) && (
        <div className="scroll-x !gap-2 !pb-1">
          {photos.map((p) => { const k = all.indexOf(p); return (
            // reuse-ok: picture thumbnails; the DS has no image toggle.
            <button
              key={p.src}
              type="button"
              onClick={() => setI(k)}
              aria-label={`Show photo ${k + 1}`}
              aria-pressed={k === i}
              className={`h-16 w-24 overflow-hidden rounded-control-md border-2 bg-sunken transition-[border-color] duration-200 ${k === i ? 'border-accent-600' : 'border-line hover:border-line-control'}`}
            >
              <img src={smallSrc(p.src)} alt="" loading="lazy" className={`h-full w-full ${p.kind === 'cutout' ? 'object-contain p-1' : 'object-cover'}`} />
            </button>
          )})}
        </div>
      )}
      <Modal isOpen={full} onOpenChange={setFull} size="xl" isDismissable>
        <Dialog title={`${car.name} photos`}>
          <div className="grid gap-3">
            {view(true)}
            {caption}
          </div>
        </Dialog>
      </Modal>
    </div>
  )
}

/** Pick a paint and the car above changes to it. */
function Paints({ list, value, onChange }: { list: CarColour[]; value: string | null; onChange: (file: string) => void }) {
  return (
    <RadioGroup aria-label="Colour" value={value} onChange={onChange} orientation="horizontal" className="flex flex-wrap gap-1.5 px-0.5 pb-0.5">
      {list.map((c) => (
        <Radio
          key={c.file}
          value={c.file}
          aria-label={c.name}
          className="group grid size-10 cursor-pointer place-items-center rounded-full border-2 border-transparent outline-offset-2 transition-[border-color] duration-200 data-[focus-visible]:outline-2 data-[focus-visible]:outline-accent-600 data-[hovered]:border-line-control data-[selected]:border-accent-600"
        >
          <span title={c.name} className="size-7 rounded-full border border-line-control" style={{ background: c.roof ? `linear-gradient(${c.roof} 50%, ${c.hex} 50%)` : c.hex }} />
        </Radio>
      ))}
    </RadioGroup>
  )
}
