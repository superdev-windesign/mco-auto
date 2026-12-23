import type { CarModel } from './cars'

/** Match-ups people ask for most. They come first in lists. */
export const POPULAR_PAIRS: [string, string][] = [
  ['hyundai-creta', 'kia-seltos'], ['tata-punch', 'maruti-fronx'], ['tata-nexon', 'maruti-brezza'], ['maruti-swift', 'maruti-baleno'],
  ['maruti-baleno', 'hyundai-i20'], ['hyundai-venue', 'kia-sonet'], ['maruti-fronx', 'maruti-brezza'], ['maruti-dzire', 'hyundai-aura'],
  ['mahindra-scorpio-n', 'mahindra-xuv700'], ['mahindra-thar', 'maruti-jimny'], ['maruti-grand-vitara', 'toyota-hyryder'], ['maruti-ertiga', 'kia-carens-clavis'],
  ['tata-sierra', 'hyundai-creta'], ['tata-nexon', 'hyundai-venue'], ['tata-punch', 'hyundai-venue'], ['mahindra-xuv-3xo', 'hyundai-creta'],
  ['tata-curvv', 'hyundai-creta'], ['tata-nexon', 'skoda-kylaq'], ['tata-punch', 'renault-kiger'], ['tata-punch', 'hyundai-exter'],
  ['mahindra-xuv-3xo', 'kia-sonet'], ['tata-curvv', 'kia-seltos'], ['skoda-kushaq', 'volkswagen-taigun'], ['hyundai-verna', 'volkswagen-virtus'],
  ['skoda-slavia', 'volkswagen-virtus'], ['honda-city', 'hyundai-verna'], ['tata-nexon-ev', 'mg-windsor-ev'], ['tata-curvv-ev', 'mahindra-be-6'],
  ['honda-alpha', 'hyundai-creta-electric'], ['tata-harrier', 'mahindra-xuv700'], ['tata-safari', 'mahindra-xuv700'], ['toyota-innova-hycross', 'kia-carens-clavis'],
  ['mahindra-thar-roxx', 'mahindra-scorpio-n'], ['bmw-x1', 'mercedes-benz-gla'], ['bmw-3-series', 'mercedes-benz-c-class'], ['honda-elevate', 'hyundai-creta'],
]


const popular = new Set(POPULAR_PAIRS.map((p) => p.join('-vs-')))

/** A-vs-B and B-vs-A are the same comparison, so both use one address. */
export function pairSlug(a: string, b: string) {
  if (popular.has(`${a}-vs-${b}`)) return `${a}-vs-${b}`
  if (popular.has(`${b}-vs-${a}`)) return `${b}-vs-${a}`
  return [a, b].sort().join('-vs-')
}

/** The comparisons search engines are asked to list: the popular ones, and every car people can cross-shop up to ₹30 lakh with its rivals. */
export function listedPairs(cars: CarModel[]): string[] {
  const onSale = new Map(cars.filter((c) => c.status !== 'upcoming').map((c) => [c.slug, c]))
  const out = new Set(POPULAR_PAIRS.filter((p) => p.every((s) => onSale.has(s))).map(([a, b]) => pairSlug(a, b)))
  for (const c of onSale.values()) for (const r of c.rivals) if (r !== c.slug && c.price[0] <= 30 && (onSale.get(r)?.price[0] ?? 99) <= 30) out.add(pairSlug(c.slug, r))
  return [...out]
}
