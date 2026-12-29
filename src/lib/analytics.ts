// Google Analytics 4. Counts page views and the useful things visitors do, and never sends a name, phone number or email.
// The list of events, and the settings they need in Google Analytics, is in docs/analytics.md.
import { useEffect, useRef } from 'react'
import { brandBySlug } from '../data/brands'
import { SEED_CARS } from '../data/cars'

/** The "Measurement ID" of the web stream in Google Analytics (G-...). It is public. While it is empty nothing loads. */
export const GA_ID: string = 'G-9ZKP3FM2E9'

/** Only the real site counts, so the test link and local work never mix into the numbers. */
const HOSTS = ['motorcosmo.in', 'www.motorcosmo.in']

type Value = string | number | boolean | undefined
type Params = Record<string, Value | object[]>

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

let on = false
let lastPage = ''
let once = new Set<string>()

// Google's script reads the `arguments` object itself; a plain array is ignored.
function gtag(..._args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer!.push(arguments)
}

// The European Economic Area, the UK and Switzerland, where analytics cookies need a yes first. We do not ask, so none are set there.
const ASK_FIRST = 'AT BE BG HR CY CZ DE DK EE ES FI FR GR HU IE IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK GB CH'.split(' ')

export function startAnalytics(visitor: { signedIn: boolean; admin: boolean; state: string; lang: string }) {
  if (!GA_ID || !HOSTS.includes(window.location.hostname)) return
  on = true
  window.dataLayer ??= []
  const ads = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }
  gtag('consent', 'default', { ...ads, analytics_storage: 'granted' })
  gtag('consent', 'default', { ...ads, analytics_storage: 'denied', region: ASK_FIRST })
  gtag('js', new Date())
  setVisitor({ signed_in: visitor.signedIn ? 'yes' : 'no', home_state: visitor.state, site_language: visitor.lang })
  // The team's own visits are marked, so Google Analytics can leave them out.
  if (visitor.admin) gtag('set', { traffic_type: 'internal' })
  gtag('config', GA_ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false })

  // Events wait in the queue, so the script can come after the page itself has loaded.
  const load = () => document.head.append(Object.assign(document.createElement('script'), { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${GA_ID}` }))
  if (document.readyState === 'complete') load()
  else window.addEventListener('load', load, { once: true })
}

export function setVisitor(properties: Record<string, string>) {
  if (on) gtag('set', 'user_properties', properties)
}

const personal = (text: string) => /@|\d[\d\s-]{6,}\d/.test(text)

const GROUPS: Record<string, string> = {
  '': 'Home', cars: 'Car list', brands: 'Brands', brand: 'Brand', car: 'Car', compare: 'Compare', 'on-road-price': 'On-road price', news: 'News', blog: 'Blog',
  guides: 'Guides', tools: 'Tools', 'price-changes': 'Price changes', login: 'Account', signup: 'Account', account: 'Account',
}

/** One page view for each address the visitor opens. Filters and searches on the same page are events, not page views. */
export function pageView(pathname: string) {
  if (!on || pathname.startsWith('/admin')) return
  const [, kind, , sub] = pathname.split('/')
  const url = new URL(window.location.href)
  if (personal(url.searchParams.get('q') ?? '')) url.searchParams.delete('q')
  const page = {
    page_location: url.href,
    page_title: document.title,
    page_referrer: lastPage || document.referrer,
    content_group: sub === 'price-in' ? 'City price' : (GROUPS[kind] ?? 'Other'),
  }
  // Set, so events later on this page belong to it as well.
  gtag('set', page)
  gtag('event', 'page_view', page)
  lastPage = url.href
  once = new Set()
}

export function track(event: string, params: Params = {}) {
  if (on) gtag('event', event, params)
}

/** At most once for each page the visitor opens. */
export function trackOnce(event: string, params: Params = {}) {
  const key = event + JSON.stringify(params)
  if (once.has(key)) return
  once.add(key)
  track(event, params)
}

export function trackSearch(term: string, opened: string) {
  const text = term.trim().toLowerCase()
  if (text.length > 1 && !personal(text)) track('search', { search_term: text, opened })
}

/** Cars the way Google's own reports expect them, so "Items viewed" and the like work without extra setup. */
export function carItems(...picks: { slug?: string; variant?: string }[]) {
  const items = picks.flatMap(({ slug, variant }) => {
    const c = SEED_CARS.find((x) => x.slug === slug)
    if (!c) return []
    const brand = brandBySlug(c.brand)?.name
    return [{ item_id: c.slug, item_name: `${brand ?? ''} ${c.name}`.trim(), item_brand: brand, item_category: c.body, item_variant: variant, price: Math.round(c.price[0] * 1e5) }]
  })
  return items.length ? { currency: 'INR', items } : {}
}

/** Counts a calculator as used when one of its inputs changes, not when its page opens. */
export function useCalculatorEvent(tool: string, inputs: unknown[]) {
  useOnChange(() => trackOnce('calculator_use', { tool }), inputs)
}

/** Runs after `inputs` change, but not for their first value. */
export function useOnChange(run: () => void | (() => void), inputs: unknown[]) {
  const key = JSON.stringify(inputs)
  const seen = useRef(key)
  useEffect(() => {
    if (seen.current === key) return
    seen.current = key
    return run()
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
}
