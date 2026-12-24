// Runs after the browser build and writes every page that search engines and AI assistants should read as plain HTML:
// dist/pages/<path>.html, the sitemaps, and llms.txt. Most AI crawlers do not run scripts, so without this they see an empty page.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { byNewest, feed, fillShell, pathOf, renderList, renderPage, sitemap, toCard } from '../server/articles/lib.mjs'
import App from './App'
import type { Article } from './data/articles'
import { BRANDS } from './data/brands'
import { SEED_CARS } from './data/cars'
import { BEST_LISTS } from './data/guides'
import { setArticles } from './lib/articles'
import { priceRange } from './lib/format'
import { ABOUT, brandAnswer, carBySlug, fullName, indexedPages, seoFor, SITE } from './lib/seo'

const DIST = 'dist'
const shell = readFileSync(`${DIST}/index.html`, 'utf8')
if (!shell.includes('<div id="root"></div>')) throw new Error('dist/index.html must be the empty page')

const write = (file: string, text: string) => {
  mkdirSync(dirname(`${DIST}/${file}`), { recursive: true })
  writeFileSync(`${DIST}/${file}`, text)
}
const fileOf = (path: string) => `pages${path === '/' ? '/index' : path}.html`

const articles = readdirSync('content/articles')
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(`content/articles/${f}`, 'utf8')) as Article)
  .sort(byNewest)
setArticles(articles.map(toCard))

function build(path: string) {
  const seo = seoFor(path)
  if (!seo) throw new Error(`no title for ${path}`)
  const body = renderToStaticMarkup(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>,
  )
  write(fileOf(path), fillShell(shell, { ...seo, path: seo.canonical, body }))
}

const pages = indexedPages()
const all = Object.values(pages).flat()
for (const path of [...all, '/sales-report']) build(path)

// Shown with status 404. The app still starts on it, so a page the server does not know yet can open anyway.
const lost = renderToStaticMarkup(
  <StaticRouter location="/404">
    <App />
  </StaticRouter>,
)
write('pages/404.html', fillShell(shell, { title: 'Page not found | Motor Cosmo', description: ABOUT, path: '/404', index: false, body: lost }).replace(/<link rel="canonical"[^>]*>\n?/, ''))

// Articles, for a server without the publisher. On motorcosmo.in the publisher's own copies win.
const names = Object.fromEntries(SEED_CARS.map((c) => [c.slug, fullName(c)]))
write('pages/names.json', JSON.stringify(names))
for (const a of articles) write(fileOf(pathOf(a)), renderPage(shell, a, names))
for (const section of ['news', 'blog'] as const) write(`pages/${section}.html`, renderList(shell, section, articles))
write('feed.xml', feed(articles))

/** The day a brand's data last changed, from git. Search engines ignore dates that are always "today". */
const changed = new Map<string, string | undefined>()
function dateOf(brand: string) {
  if (!changed.has(brand)) {
    let day: string | undefined
    try {
      day = execFileSync('git', ['log', '-1', '--format=%cs', '--', `data/catalogue/${brand}.json`], { encoding: 'utf8' }).trim() || undefined
    } catch {
      /* not a git folder */
    }
    changed.set(brand, day)
  }
  return changed.get(brand)
}
const carOf = (path: string) => carBySlug(path.split('/')[2])
const withCar = (path: string) => ({ path, date: dateOf(carOf(path)?.brand ?? '') })
const maps: Record<string, string> = {
  'sitemap-site.xml': sitemap([...pages.main, ...pages.guides, ...pages.brands].map((path) => ({ path }))),
  'sitemap-cars.xml': sitemap(pages.cars.map((path) => ({ ...withCar(path), image: seoFor(path)?.image }))),
  'sitemap-compare.xml': sitemap(pages.compare.map((path) => ({ path }))),
  'sitemap-prices.xml': sitemap(pages.prices.map(withCar)),
}
for (const [file, xml] of Object.entries(maps)) write(file, xml)
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...Object.keys(maps), 'sitemap-articles.xml'].map((f) => `<sitemap><loc>${SITE}/${f}</loc></sitemap>`).join('\n')}\n</sitemapindex>\n`,
)

// A short map of the site for AI assistants. Google does not use it; it costs nothing for those that do.
const link = (path: string, name: string, note = '') => `- [${name}](${SITE}${path})${note && `: ${note}`}`
write(
  'llms.txt',
  `# Motor Cosmo

> Independent car research site for buyers in India. Ex-showroom prices of every variant, on-road price estimates for all states, side-by-side comparisons, EMI and 5-year ownership cost. Prices are ex-showroom, Delhi, in Indian rupees; on-road prices are estimates.

## Main pages

${[
    link('/cars', 'New cars in India', `${SEED_CARS.length} models with price, mileage and safety rating`),
    link('/compare', 'Compare cars'),
    link('/on-road-price', 'On-road price calculator', 'all states and union territories'),
    link('/tools/emi', 'EMI calculator'),
    link('/tools/ownership-cost', '5-year ownership cost calculator'),
    link('/news', 'Car news'),
    link('/blog', 'Car blog'),
    link('/about', 'About', 'where the numbers come from and how cars are scored'),
  ].join('\n')}

## Best car lists

${BEST_LISTS.map((g) => link(`/guides/${g.slug}`, g.title, g.blurb)).join('\n')}

## Brands

${BRANDS.map((b) => link(`/brand/${b.slug}`, `${b.name} cars`, brandAnswer(b, SEED_CARS.filter((c) => c.brand === b.slug)))).join('\n')}

## Car prices (ex-showroom)

${SEED_CARS.map((c) => link(`/car/${c.slug}`, fullName(c), `${c.status === 'upcoming' ? 'expected ' : ''}${priceRange(c.price)}`)).join('\n')}

## Guides and articles

${articles.map((a) => link(pathOf(a), a.title)).join('\n')}
`,
)

console.log(`${all.length} pages and ${articles.length} articles written to ${DIST}/pages`)
