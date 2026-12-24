import { jsonForScript } from './format'
import { seoFor, SITE } from './seo'

function tag(selector: string, make: () => HTMLElement) {
  const found = document.head.querySelector<HTMLElement>(selector)
  if (found) return found
  const el = make()
  document.head.append(el)
  return el
}
const meta = (name: string) =>
  tag(`meta[name="${name}"]`, () => Object.assign(document.createElement('meta'), { name }))

/** Keeps the address, robots and schema.org tags right when the visitor moves on without a page load. */
export function applyHead(pathname: string, first: boolean) {
  const seo = seoFor(pathname)
  tag('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' })).setAttribute('href', SITE + (seo?.canonical ?? pathname))
  // Articles are not listed in seo.ts; any other address it does not know is not a page.
  const index = seo ? seo.index : /^\/(news|blog)(\/|$)/.test(pathname)
  meta('robots').setAttribute('content', index ? 'index, follow, max-image-preview:large' : 'noindex, follow')
  if (first) return
  document.head.querySelectorAll('script[type="application/ld+json"], meta[property^="og:"], meta[property^="article:"], meta[name^="twitter:"]').forEach((el) => el.remove())
  for (const x of seo?.ld ?? []) document.head.append(Object.assign(document.createElement('script'), { type: 'application/ld+json', textContent: jsonForScript(x) }))
}
