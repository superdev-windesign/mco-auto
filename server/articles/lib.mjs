// What an article is, shared by the site build (vite.config.ts) and the server's publisher (sync.mjs).
// No packages, so it runs as it is on Node 22.

export const SITE = 'https://motorcosmo.in'

export const CATEGORIES = {
  news: ['Launch', 'Price update', 'Facelift', 'Sales', 'EV', 'Spy shots', 'Upcoming', 'Tips'],
  blog: ['Buying guide', 'Comparison', 'EV guide', 'Ownership', 'Finance & insurance', 'Safety', 'Maintenance', 'Rules & documents', 'Technology'],
}
const SECTION_NAME = { news: 'News', blog: 'Blog' }

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const DAY = /^\d{4}-\d{2}-\d{2}$/
const IMAGE = /^articles\/([a-z0-9-]+)\/([a-z0-9-]+)\.(webp|jpg|png)$/

const isText = (v) => typeof v === 'string' && v.trim().length > 0
const isTexts = (v) => Array.isArray(v) && v.length > 0 && v.every(isText)
const isDay = (v) => isText(v) && DAY.test(v) && !Number.isNaN(Date.parse(v))
const isHttps = (v) => {
  try {
    return isText(v) && new URL(v).protocol === 'https:'
  } catch {
    return false
  }
}

/** Every image path an article uses, as written in it. */
export const imagesOf = (a) => [a.hero?.src, ...(Array.isArray(a.body) ? a.body : []).filter((b) => b?.type === 'image').map((b) => b.src)].filter(Boolean)

/** Returns the list of problems. An empty list means the article may go live. `hasImage(path)` says if an image exists. */
export function problems(a, { file, hasImage, today = new Date() }) {
  const out = []
  const need = (ok, message) => ok || out.push(message)
  if (!a || typeof a !== 'object' || Array.isArray(a)) return ['not a JSON object']
  need(isText(a.slug) && SLUG.test(a.slug) && a.slug.length <= 100 && `${a.slug}.json` === file, 'slug must match the file name')
  for (const key of ['title', 'author', 'summary']) need(isText(a[key]), `${key} is missing`)
  const section = a.section ?? 'news'
  if (!Object.hasOwn(CATEGORIES, section)) out.push(`unknown section: ${section}`)
  else need(CATEGORIES[section].includes(a.cat), `unknown ${section} category: ${a.cat}`)
  // India is ahead of UTC, so tomorrow's date is allowed.
  const limit = new Date(today.getTime() + 864e5).toISOString().slice(0, 10)
  need(isDay(a.date) && a.date <= limit, 'date is invalid or in the future')
  need(a.updated === undefined || (isDay(a.updated) && a.updated <= limit), 'updated is invalid or in the future')
  need(Array.isArray(a.cars) && a.cars.every((c) => isText(c) && SLUG.test(c)), 'cars must be a list of car slugs')
  need(a.tags === undefined || (Array.isArray(a.tags) && a.tags.every(isText)), 'tags must be a list of words')
  need(Array.isArray(a.sources) && a.sources.length >= 2 && a.sources.every((s) => isText(s?.name) && isHttps(s?.url)), 'at least 2 sources with https links are needed')
  need(a.video === undefined || (isText(a.video?.title) && isHttps(a.video?.url)), 'video needs a title and an https link')
  if (a.hero !== undefined) {
    need(isText(a.hero?.src) && isText(a.hero?.alt) && isText(a.hero?.credit), 'hero needs src, alt and credit')
    need([undefined, 'photo', 'graphic'].includes(a.hero?.kind), 'hero kind must be photo or graphic')
  }
  for (const src of imagesOf(a)) need(isText(src) && IMAGE.test(src) && src.split('/')[1] === a.slug && hasImage(src), `image is missing or not allowed: ${src}`)
  need(Array.isArray(a.body) && a.body.length > 0, 'body is empty')
  for (const [i, b] of (Array.isArray(a.body) ? a.body : []).entries()) need(Boolean(BLOCK[b?.type]?.(b)), `body block ${i + 1} (${b?.type}) is invalid`)
  return out
}

const BLOCK = {
  p: (b) => isText(b.text),
  h2: (b) => isText(b.text),
  verdict: (b) => isText(b.text),
  list: (b) => isTexts(b.items),
  table: (b) => isTexts(b.head) && Array.isArray(b.rows) && b.rows.length > 0 && b.rows.every((r) => isTexts(r) && r.length === b.head.length),
  image: (b) => isText(b.src) && isText(b.alt) && (b.caption === undefined || isText(b.caption)),
  faq: (b) => Array.isArray(b.items) && b.items.length > 0 && b.items.every((f) => isText(f?.q) && isText(f?.a)),
}

const words = (b) => {
  if (b.text) return b.text
  if (b.type === 'list') return b.items.join(' ')
  if (b.type === 'table') return b.rows.flat().join(' ')
  if (b.type === 'faq') return b.items.map((f) => `${f.q} ${f.a}`).join(' ')
  return ''
}
export const readingMinutes = (a) => Math.max(1, Math.round(a.body.map(words).join(' ').split(/\s+/).length / 200))

/** What the lists need: everything but the text. */
export function toCard({ body, sources, video, ...card }) {
  return { ...card, section: card.section ?? 'news', minutes: readingMinutes({ body }) }
}

export const byNewest = (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)

export const pathOf = (a) => `/${a.section ?? 'news'}/${a.slug}`
export const anchorOf = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** The id of a YouTube video that can play inside the page. Shorts are upright, so those stay a link. */
export function youtubeId(url) {
  if (!/^https:\/\/[\w.-]+\//.test(url)) return null
  const { hostname, pathname, searchParams } = new URL(url)
  const id = hostname === 'youtu.be' ? pathname.slice(1) : /^(www\.|m\.)?youtube\.com$/.test(hostname) && pathname === '/watch' ? searchParams.get('v') : ''
  return /^[\w-]{11}$/.test(id ?? '') ? id : null
}
/** YouTube's own preview picture. This size exists for every video. */
export const posterOf = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

// ---------- The page Google and WhatsApp read ----------

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
/** JSON inside a <script>: "<" is escaped so that no text can end the script. */
const scriptJson = (v) => JSON.stringify(v).replace(/[<\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)

const HTML = {
  p: (b) => `<p>${esc(b.text)}</p>`,
  h2: (b) => `<h2 id="${anchorOf(b.text)}" class="mt-4 text-2xl font-semibold">${esc(b.text)}</h2>`,
  verdict: (b) => `<div class="card p-5"><p class="mb-1 text-sm font-semibold text-accent-700">Our verdict</p><p class="font-medium">${esc(b.text)}</p></div>`,
  list: (b) => `<ul class="grid list-disc gap-2 pl-6">${b.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`,
  table: (b) =>
    `<div class="card overflow-hidden"><div class="relative overflow-x-auto"><table class="bui-table"><thead><tr>${b.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows
      .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`)
      .join('')}</tbody></table></div></div>`,
  image: (b) => `<figure><img src="/${esc(b.src)}" alt="${esc(b.alt)}" loading="lazy" class="w-full rounded-tile">${b.caption ? `<figcaption class="mt-2 text-sm text-fg-secondary">${esc(b.caption)}</figcaption>` : ''}</figure>`,
  faq: (b) => b.items.map((f) => `<div><h3 class="font-semibold">${esc(f.q)}</h3><p>${esc(f.a)}</p></div>`).join(''),
}

/**
 * Puts one page into the site's own empty index.html, so it reads right before (and without) any script.
 * `ld` is schema.org data, `body` is ready HTML, `extra` is more HTML for the head.
 */
export function fillShell(shell, { title, description, path, image = `${SITE}/brand/share.jpg`, type = 'website', index = true, ld = [], meta = [], extra = '', body }) {
  const url = SITE + path
  const tags = [
    ['name', 'description', description],
    ['name', 'robots', index ? 'index, follow, max-image-preview:large' : 'noindex, follow'],
    ['property', 'og:type', type],
    ['property', 'og:site_name', 'Motor Cosmo'],
    ['property', 'og:locale', 'en_IN'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', url],
    ['property', 'og:image', image],
    ['name', 'twitter:card', 'summary_large_image'],
    ...meta,
  ].filter(([, , value]) => value)
  const head = [
    `<title>${esc(title)}</title>`,
    ...tags.map(([kind, name, value]) => `<meta ${kind}="${name}" content="${esc(value)}" />`),
    `<link rel="canonical" href="${esc(url)}" />`,
    ...ld.map((x) => `<script type="application/ld+json">${scriptJson(x)}</script>`),
    extra,
  ].filter(Boolean).join('\n')
  // Replacer functions, because "$&" inside a text must stay as it is written.
  return shell
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace('</head>', () => `${head}\n</head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
}

const ORG = { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Motor Cosmo', url: `${SITE}/`, logo: { '@type': 'ImageObject', url: `${SITE}/brand/icon-512.png` } }
const crumbs = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...items].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
})
const HEADER = `<header class="sticky top-0 z-40 border-b border-line bg-surface"><div class="wrap flex h-16 items-center gap-6"><a href="/"><img src="/brand/motorcosmo-logo.svg" alt="Motor Cosmo" class="h-8 w-auto sm:h-9"></a><nav aria-label="Main" class="flex gap-4 overflow-x-auto text-[15px] font-medium text-fg-secondary">${[
  ['New cars', '/cars'],
  ['Compare', '/compare'],
  ['On-road price', '/on-road-price'],
  ['News', '/news'],
  ['Blog', '/blog'],
  ['Guides', '/guides'],
]
  .map(([name, path]) => `<a href="${path}">${name}</a>`)
  .join('')}</nav></div></header>`

function video({ url, title }) {
  const id = youtubeId(url)
  const picture = id ? `<img src="${posterOf(id)}" alt="" class="mt-6 aspect-video w-full rounded-tile border border-line object-cover">` : ''
  return `<a href="${esc(url)}" rel="noreferrer">${picture}<span class="mt-2 block text-sm underline">Watch: ${esc(title)}</span></a>`
}

/** One article as a page. `names` (car slug → full name, from the site's build) turns the cars of the story into links. */
export function renderPage(shell, a, names = {}) {
  const section = a.section ?? 'news'
  const path = pathOf(a)
  const image = a.hero ? `${SITE}/${a.hero.src}` : undefined
  const questions = a.body.filter((b) => b.type === 'faq').flatMap((b) => b.items)
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': section === 'news' ? 'NewsArticle' : 'BlogPosting',
      headline: a.title,
      description: a.summary,
      image: image ? [image] : undefined,
      datePublished: a.date,
      dateModified: a.updated ?? a.date,
      author: { '@type': 'Organization', name: a.author, url: `${SITE}/about` },
      publisher: ORG,
      mainEntityOfPage: SITE + path,
      articleSection: a.cat,
      keywords: a.tags,
      about: a.cars.filter((c) => names[c]).map((c) => ({ '@type': 'Car', name: names[c], url: `${SITE}/car/${c}` })),
      citation: a.sources.map((s) => s.url),
    },
    crumbs([[SECTION_NAME[section], `/${section}`], [a.title, path]]),
    ...(questions.length ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: questions.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] : []),
  ]
  const cars = a.cars.filter((c) => names[c])
  const body = `${HEADER}
<main class="wrap py-8"><nav aria-label="Breadcrumb" class="text-sm text-fg-secondary"><a href="/">Home</a> / <a href="/${section}">${SECTION_NAME[section]}</a></nav>
<article class="mx-auto max-w-3xl"><h1 class="mt-3 text-3xl font-semibold leading-tight sm:text-[42px]">${esc(a.title)}</h1>
<p class="mt-3 text-sm text-fg-secondary">${esc(a.author)}, <time datetime="${a.date}">${a.date}</time>${a.updated ? `, updated <time datetime="${a.updated}">${a.updated}</time>` : ''}</p>
${a.hero ? `<img src="/${esc(a.hero.src)}" alt="${esc(a.hero.alt)}" fetchpriority="high" class="mt-6 aspect-video w-full rounded-tile border border-line object-cover">` : ''}
<p class="mt-6 text-lg font-semibold leading-relaxed text-fg">${esc(a.summary)}</p>
${a.video ? video(a.video) : ''}
<div class="mt-4 grid gap-4 text-[17px] leading-relaxed">${a.body.map((b) => HTML[b.type](b)).join('\n')}</div>
${cars.length ? `<p class="mt-8">Cars in this story: ${cars.map((c) => `<a href="/car/${c}" class="underline">${esc(names[c])}</a>`).join(', ')}</p>` : ''}
<p class="mt-8 border-t border-line pt-4 text-sm text-fg-secondary">Sources: ${a.sources.map((s) => `<a href="${esc(s.url)}" rel="noreferrer" class="underline">${esc(s.name)}</a>`).join(', ')}</p></article></main>`
  return fillShell(shell, {
    title: fullTitle(a.title),
    description: a.summary,
    path,
    image,
    type: 'article',
    ld,
    meta: [
      ['property', 'article:published_time', a.date],
      ['property', 'article:modified_time', a.updated ?? a.date],
    ],
    extra: `<script type="application/json" id="article-data">${scriptJson(a)}</script>`,
    body,
  })
}

/** The site's name goes behind a title when search results have room for it. */
export const fullTitle = (title) => (title.length <= 46 && !title.includes('Motor Cosmo') ? `${title} | Motor Cosmo` : title)

/** Title, description and heading of the News and Blog pages. */
export const LISTS = {
  news: ['Car News India: Launches, Prices and Updates', 'Latest car news from India: new launches, price changes, facelifts, sales and EV updates, each with its sources.', 'Car news'],
  blog: ['Car Blog: Buying, Owning and Running a Car in India', 'Plain answers on choosing, buying, insuring, running and looking after a car in India: comparisons, EVs, loans, safety and rules.', 'Car blog'],
}
/** The News or Blog page with a link to every article, so none of them depends on a script to be found. */
export function renderList(shell, section, articles) {
  const [title, description, h1] = LISTS[section]
  const list = articles.filter((a) => (a.section ?? 'news') === section)
  const body = `${HEADER}
<main class="wrap py-8"><h1 class="text-3xl font-semibold sm:text-4xl">${h1}</h1><p class="mt-2 text-fg-secondary">${esc(description)}</p>
<ul class="mt-8 grid gap-5">${list.map((a) => `<li><a href="${pathOf(a)}" class="text-lg font-semibold">${esc(a.title)}</a><p class="text-sm text-fg-secondary">${esc(a.cat)}, <time datetime="${a.date}">${a.date}</time></p><p>${esc(a.summary)}</p></li>`).join('\n')}</ul></main>`
  const ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: h1, url: `${SITE}/${section}`, publisher: ORG, mainEntity: { '@type': 'ItemList', itemListElement: list.slice(0, 50).map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.title, url: SITE + pathOf(a) })) } },
    crumbs([[SECTION_NAME[section], `/${section}`]]),
  ]
  // The app starts with this list, so the page does not jump while it loads the rest.
  const extra = `<script type="application/json" id="article-list">${scriptJson(list.slice(0, 200).map(toCard))}</script>`
  return fillShell(shell, { title: fullTitle(title), description, path: `/${section}`, ld, extra, body })
}

/** The newest articles as RSS, which Bing, news readers and some assistants follow. */
export function feed(articles) {
  const item = (a) => `<item><title>${esc(a.title)}</title><link>${SITE}${pathOf(a)}</link><guid>${SITE}${pathOf(a)}</guid><pubDate>${new Date(a.date).toUTCString()}</pubDate><category>${esc(a.cat)}</category><description>${esc(a.summary)}</description></item>`
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Motor Cosmo</title><link>${SITE}/</link><description>Car news and guides for India</description><language>en-in</language><atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />\n${articles.slice(0, 50).map(item).join('\n')}\n</channel></rss>\n`
}

export function sitemap(entries) {
  const row = ({ path, date, image }) => `<url><loc>${esc(SITE + path)}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}${image ? `<image:image><image:loc>${esc(image)}</image:loc></image:image>` : ''}</url>`
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${entries.map(row).join('\n')}\n</urlset>\n`
}

/** Tells Bing, Yandex and the other IndexNow engines that pages are new or changed. The key is public by design: it is a file on the site. */
export const INDEXNOW_KEY = 'd96135709f591f06a4784c610c807139'
export async function indexNow(paths, { api = 'https://api.indexnow.org/indexnow' } = {}) {
  for (let i = 0; i < paths.length; i += 10_000) {
    const res = await fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(SITE).host, key: INDEXNOW_KEY, keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`, urlList: paths.slice(i, i + 10_000).map((p) => SITE + p) }),
      signal: AbortSignal.timeout(30_000),
    })
    if (!res.ok) throw new Error(`IndexNow answered ${res.status}`)
  }
}
