// What search engines and AI assistants are told about each page: title, description, address and schema.org data.
// Used twice: when the pages are built (src/prerender.tsx) and when a visitor moves between pages (lib/head.ts).
import { fullTitle } from '../../server/articles/lib.mjs'
import { brandBySlug, BRANDS, type Brand } from '../data/brands'
import { BODY_LABEL, FUEL_UNIT, SEED_CARS, type CarModel } from '../data/cars'
import { ARTICLE_GUIDES, BEST_LISTS, sortList } from '../data/guides'
import { listedPairs, pairSlug } from '../data/pairs'
import { CITIES } from '../data/states'
import { heroImage } from '../components/CarPic'
import { onRoad, seatLabel, variantsOf } from './calc'
import { lakh, monthLabel, priceRange } from './format'
import { claimedSpan } from './specs'

export const SITE = 'https://motorcosmo.in'
export const INSTAGRAM = 'https://www.instagram.com/motorcosmo7/'
export const ABOUT = 'Motor Cosmo: answer 5 questions and find the car that fits you. New car prices, on-road price in your state, comparisons, EMI and car news.'

export interface Seo {
  title: string
  description: string
  /** The one address of this page. Usually its own path. */
  canonical: string
  /** False for pages that work but should not be in search results. */
  index: boolean
  image?: string
  ld: object[]
}

const bySlug = new Map(SEED_CARS.map((c) => [c.slug, c]))
const pairs = new Set(listedPairs(SEED_CARS))

const onSale = (c: CarModel) => c.status !== 'upcoming'
export const fullName = (c: CarModel) => `${brandBySlug(c.brand)?.name ?? ''} ${c.name}`.trim()
const list = (words: string[], last = 'and') => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} ${last} ${words.at(-1)}`)
const yearOf = (cars: CarModel[]) => (cars.map((c) => c.checked ?? '').sort().at(-1) || '2026').slice(0, 4)
const monthOf = (cars: CarModel[]) => monthLabel(cars.map((c) => c.checked ?? '').sort().at(-1) || '2026-12')

/** Google shows about 155 characters, so a longer text ends at the last whole sentence or word that fits. */
function cut(text: string, max = 158) {
  if (text.length <= max) return text
  const part = text.slice(0, max)
  const stop = part.lastIndexOf('. ')
  return stop > 90 ? part.slice(0, stop + 1) : `${part.slice(0, part.lastIndexOf(' ')).replace(/[,;:]$/, '')}…`
}

// ---------- Answers: one plain paragraph that says what the page is about, shown on the page itself ----------

export function carAnswer(c: CarModel) {
  const name = fullName(c)
  const body = BODY_LABEL[c.body].split(' / ')[0].replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase())
  const fuels = list(c.fuels.map((f) => (f === 'CNG' ? f : f.toLowerCase())), 'or')
  if (!onSale(c)) return `The ${name} is an upcoming ${body}, expected in India in ${c.expected} at about ${priceRange(c.price)} ex-showroom. Price and specs are estimates until ${brandBySlug(c.brand)?.name} confirms them.`
  const vs = variantsOf(c)
  const figures = c.fuels.filter((f) => c.mileage[f]).map((f) => `${claimedSpan(c, f).replace(/ range$/, '')}${c.fuels.length > 1 ? ` (${f === 'CNG' ? f : f.toLowerCase()})` : ''}`)
  const base = vs[0]
  return [
    `The ${name} price in India ${c.price[0] === c.price[1] ? 'is' : 'ranges from'} ${c.price[0] === c.price[1] ? lakh(c.price[0]) : `${lakh(c.price[0])} to ${lakh(c.price[1])}`}, ex-showroom.`,
    `It is ${/^(8|11|18)/.test(seatLabel(c)) ? 'an' : 'a'} ${seatLabel(c).replace(/ seats$/, '')}-seat ${body} sold in ${vs.length} ${vs.length === 1 ? 'variant' : 'variants'} with ${fuels} power.`,
    base ? `The cheapest variant, the ${base.name}, costs about ${lakh(onRoad(base.price, base.fuel, 'DL').total / 100000)} on-road in Delhi.` : '',
    figures.length ? `Claimed ${c.fuels.every((f) => f === 'Electric') ? 'range' : 'mileage'}: ${list(figures)}.` : '',
    c.ncap ? `It has a ${c.ncap}-star NCAP crash rating and up to ${c.airbags} airbags.` : c.airbags ? `It has up to ${c.airbags} airbags; we found no NCAP rating for it yet.` : '',
  ].filter(Boolean).join(' ')
}

export function brandAnswer(b: Brand, all: CarModel[]) {
  const live = all.filter(onSale).sort((x, y) => x.price[0] - y.price[0])
  if (!live.length) return ''
  const top = [...live].sort((x, y) => y.price[1] - x.price[1])[0]
  if (live.length === 1) return `${b.name} sells one model in India, the ${live[0].name}, priced ${priceRange(live[0].price)} ex-showroom.`
  return `${b.name} sells ${live.length} models in India, from the ${live[0].name} at ${lakh(live[0].price[0])} to the ${top.name} at up to ${lakh(top.price[1])} ex-showroom.`
}

export function compareAnswer(cars: CarModel[]) {
  const one = (c: CarModel) =>
    `The ${fullName(c)} costs ${priceRange(c.price)} ex-showroom${c.mileage[c.fuels[0]] ? `, claims up to ${c.mileage[c.fuels[0]]} ${FUEL_UNIT[c.fuels[0]]} (${c.fuels[0].toLowerCase()})` : ''}${c.ncap ? ` and has a ${c.ncap}-star NCAP rating` : ''}.`
  return cars.map(one).join(' ')
}

// ---------- schema.org ----------

const url = (path: string) => SITE + path
const ORG = {
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: 'Motor Cosmo',
  url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: `${SITE}/brand/icon-512.png`, width: 512, height: 512 },
  sameAs: [INSTAGRAM],
}
const crumbs = (...items: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: ([['Home', '/'], ...items] as [string, string][]).map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(path) })),
})
const itemList = (name: string, cars: CarModel[]) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name,
  numberOfItems: cars.length,
  itemListElement: cars.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: fullName(c), url: url(`/car/${c.slug}`) })),
})
const picture = (c: CarModel) => {
  const src = heroImage(c.slug)?.src
  return src ? url(src) : undefined
}

function carSchema(c: CarModel) {
  const vs = variantsOf(c)
  const known = (n: number, unitCode: string) => (n ? { '@type': 'QuantitativeValue', value: n, unitCode } : undefined)
  return {
    '@context': 'https://schema.org',
    // Google rejects a Product without an offer, so a car that is not on sale yet is only a Car.
    '@type': onSale(c) ? ['Product', 'Car'] : 'Car',
    '@id': `${url(`/car/${c.slug}`)}#car`,
    name: fullName(c),
    url: url(`/car/${c.slug}`),
    image: picture(c),
    description: carAnswer(c),
    brand: { '@type': 'Brand', name: brandBySlug(c.brand)?.name },
    model: c.name,
    bodyType: BODY_LABEL[c.body],
    fuelType: c.fuels,
    vehicleTransmission: c.trans,
    vehicleSeatingCapacity: c.seats,
    numberOfAirbags: c.airbags || undefined,
    cargoVolume: known(c.boot, 'LTR'),
    wheelbase: known(c.dims[3], 'MMT'),
    // A price range from the maker's list, not an offer of ours, and never a rating.
    offers: onSale(c) ? { '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: Math.round(c.price[0] * 1e5), highPrice: Math.round(c.price[1] * 1e5), offerCount: vs.length } : undefined,
  }
}

// ---------- One entry per page ----------

const page = (path: string, title: string, description: string, ld: object[] = [], more: Partial<Seo> = {}): Seo => ({
  title: fullTitle(title),
  description: cut(description),
  canonical: path,
  index: true,
  ld,
  ...more,
})

const live = SEED_CARS.filter(onSale)
const FIXED: Record<string, () => Seo> = {
  '/': () =>
    page('/', 'Motor Cosmo: New Car Prices, On-Road Price & Comparisons', `Find the right car in India. Prices of ${live.length} new cars and every variant, on-road price in your state, side-by-side comparisons, EMI and 5-year running cost.`, [
      { '@context': 'https://schema.org', '@graph': [ORG, { '@type': 'WebSite', '@id': `${SITE}/#website`, name: 'Motor Cosmo', alternateName: ['MotorCosmo', 'motorcosmo.in'], url: `${SITE}/`, inLanguage: 'en-IN', publisher: { '@id': `${SITE}/#organization` } }] },
    ]),
  '/cars': () => page('/cars', `New Cars in India ${yearOf(live)}: Prices, Mileage & Specs`, `All ${live.length} new cars on sale in India with ex-showroom price, mileage, safety rating and seats. Filter by budget, fuel, body type and gearbox.`, [crumbs(['New cars', '/cars'])]),
  '/brands': () => page('/brands', `Car Brands in India ${yearOf(live)}: All ${BRANDS.length} Carmakers`, `Every car brand that sells in India, from ${list(BRANDS.slice(0, 4).map((b) => b.name))} to luxury makers, with starting prices and model lists.`, [crumbs(['Brands', '/brands'])]),
  '/compare': () => page('/compare', 'Compare Cars: Price, Specs, Mileage & Running Cost', 'Compare up to 4 cars side by side: on-road price, features, safety rating, claimed mileage and 5-year ownership cost. Free PDF report.', [crumbs(['Compare cars', '/compare'])]),
  '/on-road-price': () => page('/on-road-price', `On-Road Price Calculator ${yearOf(live)}: All States of India`, 'Work out the on-road price of any new car in all 36 states and UTs: ex-showroom price, RTO road tax, registration, insurance, TCS and FASTag, line by line.', [crumbs(['On-road price', '/on-road-price'])]),
  '/price-changes': () => page('/price-changes', 'Car Price Changes in India: Recent Cuts and Hikes', 'Recent car price cuts, price hikes and launches in India, with old and new ex-showroom prices.', [crumbs(['Price changes', '/price-changes'])]),
  '/guides': () => page('/guides', 'Car Buying Guides and Best Car Lists', `Best cars by budget, fuel and family size, plus plain guides on on-road price, car loans, CNG, EVs and delivery-day checks in India.`, [crumbs(['Guides', '/guides'])]),
  '/tools/car-match': () => page('/tools/car-match', 'Which Car Should I Buy? Car Match Quiz', 'Answer 5 short questions on budget, family, fuel and driving, and see which new cars in India fit you best, with prices and reasons.', [crumbs(['Car Match', '/tools/car-match'])]),
  '/tools/emi': () => page('/tools/emi', 'Car Loan EMI Calculator with On-Road Price', 'Calculate the monthly EMI for any new car or loan amount. Set down payment, interest rate and tenure, and see total interest and the EMI you can afford.', [crumbs(['EMI calculator', '/tools/emi'])]),
  '/tools/ownership-cost': () => page('/tools/ownership-cost', 'Car Ownership Cost Calculator: 5-Year Running Cost', 'See what a car really costs over 5 years in India: fuel or charging, service, insurance, tyres and resale value, for petrol, diesel, CNG, hybrid and EV.', [crumbs(['Ownership cost', '/tools/ownership-cost'])]),
  '/about': () => page('/about', 'About Motor Cosmo', 'Motor Cosmo is an independent car research site for Indian buyers. How we collect prices, work out on-road costs and score cars.', [{ '@context': 'https://schema.org', '@type': 'AboutPage', url: url('/about'), mainEntity: ORG }, crumbs(['About', '/about'])]),
  '/contact': () => page('/contact', 'Contact Motor Cosmo', 'Send Motor Cosmo a question, a price correction, a guide request or a partnership enquiry.', [crumbs(['Contact', '/contact'])]),
  '/privacy': () => page('/privacy', 'Privacy Policy', 'What Motor Cosmo stores when you sign in with Google, send an enquiry or shortlist a car, and how to delete it.', [crumbs(['Privacy', '/privacy'])]),
  // Demo figures: the page works, but it must not be quoted as fact.
  '/sales-report': () => page('/sales-report', 'Car Sales Report', 'Sample car sales figures by brand and model.', [], { index: false }),
  ...Object.fromEntries(['/login', '/signup', '/account', '/admin'].map((p) => [p, () => page(p, p === '/account' ? 'My Garage' : p === '/admin' ? 'Admin panel' : 'Sign in', ABOUT, [], { index: false })])),
}

function carPage(c: CarModel) {
  const name = fullName(c)
  const path = `/car/${c.slug}`
  const title = onSale(c) ? `${name} Price ${yearOf([c])}: On-Road Price, Variants, Mileage` : `${name}: Expected Price, Launch Date and Specs`
  const mileage = c.mileage[c.fuels[0]] ? `, ${claimedSpan(c, c.fuels[0])}` : ''
  const about = onSale(c)
    ? `${name} price in India: ${priceRange(c.price)} ex-showroom. ${variantsOf(c).length} variants, on-road price by city${mileage}${c.ncap ? `, ${c.ncap}-star safety` : ''}, colours, pros and cons.`
    : carAnswer(c)
  return page(path, title, about, [carSchema(c), crumbs([brandBySlug(c.brand)?.name ?? '', `/brand/${c.brand}`], [c.name, path])], { image: picture(c) })
}

/** City prices are worth a place in search for cars that sell in numbers, not for a ₹3 crore coupe. */
export const hasCityPages = (c: CarModel) => onSale(c) && c.price[0] <= 30

function cityPage(c: CarModel, citySlug: string) {
  const city = CITIES.find((x) => x.slug === citySlug)
  const vs = variantsOf(c)
  if (!city || !vs.length) return null
  const totals = vs.map((v) => onRoad(v.price, v.fuel, city.state).total / 1e5)
  const name = fullName(c)
  const path = `/car/${c.slug}/price-in/${city.slug}`
  const [lo, hi] = [Math.min(...totals), Math.max(...totals)]
  return page(
    path,
    `${name} On-Road Price in ${city.name} (${yearOf([c])})`,
    `${name} on-road price in ${city.name} ${lo === hi ? `is about ${lakh(lo)}` : `ranges from about ${lakh(lo)} to ${lakh(hi)}`}. Road tax, registration, insurance and other charges for ${vs.length === 1 ? 'its one variant' : `all ${vs.length} variants`}.`,
    [crumbs([brandBySlug(c.brand)?.name ?? '', `/brand/${c.brand}`], [c.name, `/car/${c.slug}`], [`Price in ${city.name}`, path])],
    { image: picture(c), index: hasCityPages(c) },
  )
}

function brandPage(b: Brand) {
  const all = SEED_CARS.filter((c) => c.brand === b.slug)
  const cars = all.filter(onSale).sort((x, y) => x.price[0] - y.price[0])
  const path = `/brand/${b.slug}`
  return page(path, `${b.name} Cars Price List ${yearOf(all)}: All Models in India`, `${brandAnswer(b, all)} See prices, mileage, fuel options and variants of every ${b.name} car.`, [
    itemList(`${b.name} cars in India`, cars),
    crumbs(['Brands', '/brands'], [b.name, path]),
  ])
}

function comparePage(slug: string) {
  const cars = slug.split('-vs-').map((s) => bySlug.get(s))
  const [a, b] = cars
  if (cars.length !== 2 || !a || !b) return null
  const main = pairSlug(a.slug, b.slug)
  const path = `/compare/${main}`
  return page(path, `${fullName(a)} vs ${fullName(b)}: Which Is Better?`, `${a.name} vs ${b.name}: ${priceRange(a.price)} against ${priceRange(b.price)}. Compare on-road price, mileage, safety, space, features and 5-year running cost.`, [crumbs(['Compare cars', '/compare'], [`${a.name} vs ${b.name}`, path])], {
    image: picture(a),
    index: pairs.has(main),
  })
}

function guidePage(slug: string) {
  const path = `/guides/${slug}`
  const best = BEST_LISTS.find((g) => g.slug === slug)
  if (best) {
    const cars = SEED_CARS.filter(best.filter).sort(sortList(best))
    const top = cars.slice(0, 3).map(fullName)
    return page(path, `${best.title} in India (${monthOf(cars)})`, `${top.length ? `${list(top)} lead our list of ${cars.length}. ` : ''}${best.blurb}`, [itemList(`${best.title} in India`, cars), crumbs(['Guides', '/guides'], [best.title, path])], { image: cars[0] && picture(cars[0]) })
  }
  const g = ARTICLE_GUIDES.find((x) => x.slug === slug)
  if (!g) return null
  return page(path, g.title, g.blurb, [
    { '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.blurb, datePublished: g.date, dateModified: g.date, image: `${SITE}/brand/share.jpg`, author: ORG, publisher: ORG, mainEntityOfPage: url(path) },
    crumbs(['Guides', '/guides'], [g.title, path]),
  ])
}

/** Everything about one address, or null when this file does not know it (articles bring their own; the rest does not exist). */
export function seoFor(pathname: string): Seo | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  if (Object.hasOwn(FIXED, path)) return FIXED[path]()
  const [, kind, slug, sub, city, extra] = path.split('/')
  if (!slug || extra !== undefined) return null
  const car = bySlug.get(slug)
  if (kind === 'car' && car) return sub === undefined ? carPage(car) : sub === 'price-in' && city ? cityPage(car, city) : null
  if (sub !== undefined) return null
  const brand = brandBySlug(slug)
  if (kind === 'brand' && brand) return brandPage(brand)
  if (kind === 'compare') return comparePage(slug)
  if (kind === 'guides') return guidePage(slug)
  return null
}

/** Every page that belongs in search results, by sitemap. News and blog are not here: the article publisher lists those. */
export function indexedPages() {
  return {
    main: Object.keys(FIXED).filter((p) => FIXED[p]().index),
    brands: BRANDS.filter((b) => SEED_CARS.some((c) => c.brand === b.slug)).map((b) => `/brand/${b.slug}`),
    guides: [...BEST_LISTS, ...ARTICLE_GUIDES].map((g) => `/guides/${g.slug}`),
    cars: SEED_CARS.map((c) => `/car/${c.slug}`),
    prices: SEED_CARS.filter(hasCityPages).flatMap((c) => CITIES.map((x) => `/car/${c.slug}/price-in/${x.slug}`)),
    compare: [...pairs].map((p) => `/compare/${p}`),
  }
}

export const carBySlug = (slug: string) => bySlug.get(slug)
