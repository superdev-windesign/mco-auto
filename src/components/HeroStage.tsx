import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRightIcon, Button, CheckIcon, PlusIcon } from '@agenticuix/react'
import { brandBySlug } from '../data/brands'
import type { Body, CarModel } from '../data/cars'
import { lakh } from '../lib/format'
import { useCars } from '../lib/hooks'
import { heroImage, smallSrc } from './CarPic'

export type Segment = Body | 'Electric'

/** One car per segment. `word` is the big lettering behind it, `label` the plain name. */
const LINE_UP: { slug: string; segment: Segment; word: string; label: string }[] = [
  { slug: 'kia-seltos', segment: 'suv', word: 'SUV', label: 'SUV' },
  { slug: 'maruti-swift', segment: 'hatchback', word: 'HATCH', label: 'Hatchback' },
  { slug: 'honda-city', segment: 'sedan', word: 'SEDAN', label: 'Sedan' },
  { slug: 'mahindra-xev-9e', segment: 'Electric', word: 'ELECTRIC', label: 'Electric' },
  { slug: 'maruti-brezza', segment: 'compact-suv', word: 'COMPACT', label: 'Compact SUV' },
  { slug: 'kia-carens-clavis', segment: 'muv', word: 'FAMILY', label: '7-seater' },
]

const HOLD = 4600
const MORPH = 1500

interface Box {
  x: number
  y: number
  w: number
  h: number
}
interface Dots {
  x: Float32Array
  y: Float32Array
  c: string[]
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/** Where a car sits: whole, on the floor line, longer cars drawn longer. */
function place(img: HTMLImageElement, car: CarModel, W: number, H: number): Box {
  const len = Math.min(1, Math.max(0.84, car.dims[0] / 4650))
  const ratio = img.naturalWidth / img.naturalHeight || 2
  let w = W * 0.96 * len
  let h = w / ratio
  const maxH = H * 0.74
  if (h > maxH) {
    h = maxH
    w = h * ratio
  }
  return { x: (W - w) / 2, y: H - h, w, h }
}

/** Turns a cut-out car into a cloud of coloured dots, ordered left to right. */
function toDots(img: HTMLImageElement, b: Box, step: number): Dots {
  const cols = Math.max(1, Math.round(b.w / step))
  const rows = Math.max(1, Math.round(b.h / step))
  const cv = document.createElement('canvas')
  cv.width = cols
  cv.height = rows
  const g = cv.getContext('2d', { willReadFrequently: true })!
  g.drawImage(img, 0, 0, cols, rows)
  const px = g.getImageData(0, 0, cols, rows).data
  const xs: number[] = []
  const ys: number[] = []
  const c: string[] = []
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const k = (j * cols + i) * 4
      if (px[k + 3] < 140) continue
      xs.push(b.x + (i + 0.5) * (b.w / cols))
      ys.push(b.y + (j + 0.5) * (b.h / rows))
      c.push(`rgb(${px[k]},${px[k + 1]},${px[k + 2]})`)
    }
  return { x: Float32Array.from(xs), y: Float32Array.from(ys), c }
}

/**
 * The hero's right side: one real car at a time, breaking into particles and gathering again as the
 * next segment. The car stands on the top edge of the quiz card below it, and follows the body type
 * picked there.
 */
export default function HeroStage({ picked, chosen, onChoose }: { picked: { segment: Segment; n: number } | null; chosen: Segment[]; onChoose: (s: Segment) => void }) {
  const cars = useCars()
  const line = useMemo(
    () =>
      LINE_UP.flatMap((l) => {
        const car = cars.find((c) => c.slug === l.slug)
        const img = car && heroImage(car.slug)
        return car && img?.kind === 'cutout' ? [{ ...l, car, src: img.src, alt: img.alt, credit: img.credit }] : []
      }),
    [cars],
  )
  const [at, setAt] = useState(0)
  const [size, setSize] = useState<[number, number]>([0, 0])
  const [ready, setReady] = useState<Record<string, boolean>>({})
  const [held, setHeld] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const imgs = useRef<Record<string, HTMLImageElement | null>>({})
  const state = useRef({ at: 0, raf: 0, busy: false })
  const reduce = useMemo(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setSize([el.clientWidth, el.clientHeight])
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const show = useCallback(
    (next: number) => {
      const s = state.current
      if (next === s.at || s.busy || !line[next]) return
      const from = line[s.at]
      const to = line[next]
      const A = imgs.current[from.slug]
      const B = imgs.current[to.slug]
      const cv = canvas.current
      const [W, H] = size
      s.at = next
      setAt(next)
      if (reduce || !cv || !A?.naturalWidth || !B?.naturalWidth || !W) {
        for (const l of line) if (imgs.current[l.slug]) imgs.current[l.slug]!.style.opacity = l === to ? '1' : '0'
        return
      }
      s.busy = true
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const pad = 40 // room for dots that fly past the edges
      cv.width = (W + pad * 2) * dpr
      cv.height = (H + pad * 2) * dpr
      const g = cv.getContext('2d')!
      const step = Math.max(4, W / 118)
      const a = toDots(A, place(A, from.car, W, H), step)
      const b = toDots(B, place(B, to.car, W, H), step)
      const n = Math.max(a.c.length, b.c.length)
      const seed = Float32Array.from({ length: n * 2 }, () => Math.random())
      const start = performance.now()
      const frame = (now: number) => {
        const t = clamp((now - start) / MORPH)
        A.style.opacity = String(1 - clamp(t / 0.16))
        B.style.opacity = String(clamp((t - 0.8) / 0.18))
        g.setTransform(dpr, 0, 0, dpr, pad * dpr, pad * dpr)
        g.clearRect(-pad, -pad, W + pad * 2, H + pad * 2)
        const solid = clamp(t / 0.06) * (1 - clamp((t - 0.9) / 0.1))
        for (let i = 0; i < n; i++) {
          const ia = Math.floor((i / n) * a.c.length)
          const ib = Math.floor((i / n) * b.c.length)
          const r1 = seed[i * 2]
          const r2 = seed[i * 2 + 1]
          const sweep = (a.x[ia] / W) * 0.22 + r1 * 0.12
          const k = ease(clamp((t - 0.08 - sweep) / 0.52))
          const loose = Math.sin(k * Math.PI)
          const x = a.x[ia] + (b.x[ib] - a.x[ia]) * k + loose * (r1 - 0.35) * 130
          const y = a.y[ia] + (b.y[ib] - a.y[ia]) * k - loose * (18 + r2 * 120)
          const d = step * (1.12 - loose * (0.6 + r2 * 0.32))
          g.globalAlpha = solid * (1 - loose * 0.35)
          g.fillStyle = k < 0.5 ? a.c[ia] : b.c[ib]
          g.beginPath()
          if (loose < 0.04) g.rect(x - d / 2, y - d / 2, d, d)
          else g.arc(x, y, d / 2, 0, 6.2832)
          g.fill()
        }
        if (t < 1) s.raf = requestAnimationFrame(frame)
        else {
          g.clearRect(-pad, -pad, W + pad * 2, H + pad * 2)
          s.busy = false
        }
      }
      s.raf = requestAnimationFrame(frame)
    },
    [line, reduce, size],
  )
  useEffect(() => () => cancelAnimationFrame(state.current.raf), [])

  // Play on its own until someone touches it, points at it, or it leaves the screen.
  useEffect(() => {
    if (held || reduce || line.length < 2) return
    const el = box.current
    let seen = true
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.2 })
    if (el) io.observe(el)
    const id = setInterval(() => {
      const next = (state.current.at + 1) % line.length
      if (seen && !document.hidden && ready[line[next].slug]) show(next)
    }, HOLD)
    return () => {
      clearInterval(id)
      io.disconnect()
    }
  }, [held, line, ready, reduce, show])

  // The quiz leads: picking a body type below brings that car up.
  useEffect(() => {
    if (!picked) return
    setHeld(true)
    const i = line.findIndex((l) => l.segment === picked.segment)
    if (i < 0) return
    const wait = setInterval(() => {
      if (state.current.busy) return
      clearInterval(wait)
      show(i)
    }, 60)
    return () => clearInterval(wait)
  }, [picked?.n]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!line.length) return null
  const now = line[at] ?? line[0]
  const isChosen = chosen.includes(now.segment)
  const [W, H] = size
  return (
    <div className="relative" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(!!picked)}>
      <div className="flex min-h-[52px] items-start justify-between gap-3">
        <div className="min-w-0" aria-live="off">
          <p key={now.slug} className="rise">
            <Link to={`/car/${now.car.slug}`} className="block truncate text-lg font-semibold text-fg transition-colors duration-200 hover:text-accent-700">
              {brandBySlug(now.car.brand)?.name} {now.car.name}
            </Link>
            <span className="block text-sm text-fg-secondary tabular-nums">{now.label}, from {lakh(now.car.price[0])}</span>
          </p>
        </div>
        <Button variant="secondary" size="sm" leadingIcon={isChosen ? CheckIcon : PlusIcon} onPress={() => onChoose(now.segment)}>
          {isChosen ? 'Added to quiz' : 'I want this type'}
        </Button>
      </div>

      <div className="relative z-10 -ml-0.5 flex gap-0.5" role="group" aria-label="Choose a car type to look at">
        {line.map((l, i) => (
          // reuse-ok: a row of small position marks; the DS pagination dots cannot name each stop.
          <button
            key={l.slug}
            type="button"
            aria-label={`Show ${l.label}`}
            aria-pressed={i === at}
            onClick={() => (setHeld(true), show(i))}
            className="group grid h-6 w-6 place-items-center"
          >
            <span className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ${i === at ? 'w-5 bg-accent-600' : 'w-1.5 bg-line-field group-hover:bg-fg-tertiary'}`} />
          </button>
        ))}
      </div>

      <div ref={box} className="relative h-[210px] sm:h-[300px] lg:h-[340px]">
        <svg key={now.word} viewBox="0 0 600 170" className="rise pointer-events-none absolute inset-x-0 top-[2%] w-full select-none" aria-hidden>
          <defs>
            <linearGradient id="word" x1="0" x2="1">
              <stop offset="0" stopColor="var(--color-mc-cyan)" stopOpacity="0.34" />
              <stop offset="1" stopColor="var(--color-mc-lime)" stopOpacity="0.34" />
            </linearGradient>
          </defs>
          <text x="300" y="146" textAnchor="middle" textLength={now.word.length > 4 ? 590 : undefined} lengthAdjust="spacingAndGlyphs" fontSize={now.word.length > 4 ? 150 : 186} fontWeight="700" fill="url(#word)">
            {now.word}
          </text>
        </svg>
        <span className="car-shadow absolute inset-x-[7%] -bottom-3 h-6" aria-hidden />
        {line.map((l, i) => {
          const el = imgs.current[l.slug]
          const b = el && ready[l.slug] && W ? place(el, l.car, W, H) : null
          return (
            <img
              key={l.slug}
              ref={(n) => {
                imgs.current[l.slug] = n
                // Opacity belongs to the animation, never to React.
                if (n && !n.style.opacity) n.style.opacity = i === 0 ? '1' : '0'
              }}
              src={i === 0 || ready[line[0].slug] ? l.src : undefined}
              srcSet={i === 0 || ready[line[0].slug] ? `${smallSrc(l.src)} 640w, ${l.src} 1400w` : undefined}
              sizes="(min-width: 1024px) 600px, 94vw"
              alt={i === at ? l.alt : ''}
              title={l.credit}
              aria-hidden={i !== at}
              onLoad={() => setReady((r) => ({ ...r, [l.slug]: true }))}
              className="pointer-events-none absolute max-w-none"
              style={{ left: b?.x ?? 0, top: b?.y ?? 0, width: b?.w ?? 0, height: b?.h ?? 0 }}
            />
          )
        })}
        <canvas ref={canvas} className="pointer-events-none absolute -left-10 -top-10" style={{ width: W + 80, height: H + 80 }} aria-hidden />
      </div>

      <Link to={`/cars?${now.segment === 'Electric' ? 'fuel=Electric' : `body=${now.segment}`}`} className="sr-only focus:not-sr-only">
        See all {now.label} cars <ArrowRightIcon className="size-4" aria-hidden />
      </Link>
    </div>
  )
}
