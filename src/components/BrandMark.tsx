import { brandBySlug } from '../data/brands'

/** Width ÷ height of each logo file, so wide word marks and round badges can be given the same visual weight. */
const LOGO_RATIO: Record<string, number> = {
  audi: 2.82, bmw: 1, byd: 5.16, citroen: 1.03, honda: 1.53, hyundai: 1.6, jeep: 2.47, kia: 4.25, lamborghini: 0.87, 'land-rover': 1.91, mahindra: 2.03,
  'maruti-suzuki': 2.24, 'mercedes-benz': 1.73, mg: 1, nissan: 1.19, porsche: 1.98, renault: 1.19, skoda: 1.45, tata: 1.14, toyota: 1.54, volkswagen: 1, volvo: 1,
  'aston-martin': 2.23, bentley: 1.98, denza: 1.19, ferrari: 0.63, force: 1.51, isuzu: 6.08, lexus: 2.41, lotus: 1, maserati: 2.46, mclaren: 6.96, mini: 2.38,
  'rolls-royce': 0.57, tesla: 0.78, vinfast: 1.11,
}

/** Brands whose logo file we do not have yet: their name is set in type instead. */
export const NO_LOGO = new Set(['jsw'])

/** A brand's logo on its own, large, without a tile. */
export function BrandMark({ slug, area = 4300, className = '' }: { slug: string; area?: number; className?: string }) {
  const b = brandBySlug(slug)
  if (!b) return null
  if (NO_LOGO.has(slug)) return <span className={`grid place-items-center text-3xl font-semibold tracking-tight text-fg ${className}`} aria-hidden>{b.name}</span>
  const ratio = LOGO_RATIO[slug] ?? 1.5
  const width = Math.min(124, Math.sqrt(area * ratio))
  return (
    <span className={`grid place-items-center ${className}`}>
      <img src={`/brands/${b.slug}.webp`} alt={`${b.name} logo`} loading="lazy" width={Math.round(width)} height={Math.round(width / ratio)} style={{ width, height: width / ratio }} />
    </span>
  )
}
