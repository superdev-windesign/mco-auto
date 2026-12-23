import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { byNewest, pathOf, problems, sitemap, toCard } from './server/articles/lib.mjs'

/**
 * Writes the articles in content/articles as the same files the server's publisher makes
 * (/articles/index.json and /articles/<slug>/article.json), so the site has one way to load them.
 * On the live site the publisher's newer files are served first; see server/articles/README.md.
 */
function articles(): Plugin {
  const dir = 'content/articles'
  const files = () => {
    const list = readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .map((file) => {
        const article = JSON.parse(readFileSync(`${dir}/${file}`, 'utf8'))
        const wrong = problems(article, { file, hasImage: (src: string) => existsSync(`public/${src}`) })
        if (wrong.length) throw new Error(`${file}: ${wrong.join('; ')}`)
        return article
      })
      .sort(byNewest)
    const out = new Map<string, string>()
    out.set('articles/index.json', JSON.stringify({ articles: list.map(toCard) }))
    for (const a of list) out.set(`articles/${a.slug}/article.json`, JSON.stringify(a))
    out.set('sitemap-articles.xml', sitemap(list.map((a) => ({ path: pathOf(a), date: a.updated ?? a.date }))))
    return out
  }
  const pages = () => {
    const slugs = (path: string, pattern: RegExp) => [...readFileSync(path, 'utf8').matchAll(pattern)].map((m) => m[1])
    const cars: { slug: string }[] = JSON.parse(readFileSync('src/data/catalogue.json', 'utf8'))
    const main = ['/', '/cars', '/brands', '/compare', '/on-road-price', '/news', '/blog', '/guides', '/price-changes', '/tools/car-match', '/tools/emi', '/tools/ownership-cost', '/about', '/contact', '/privacy']
    return sitemap(
      [...main, ...slugs('src/data/brands.ts', /slug: '([a-z0-9-]+)'/g).map((s) => `/brand/${s}`), ...slugs('src/data/guides.ts', /^\s*(?:\{ )?slug: '([a-z0-9-]+)'/gm).map((s) => `/guides/${s}`), ...cars.map((c) => `/car/${c.slug}`)].map((path) => ({ path })),
    )
  }
  return {
    name: 'articles',
    generateBundle() {
      for (const [fileName, source] of files()) this.emitFile({ type: 'asset', fileName, source })
      this.emitFile({ type: 'asset', fileName: 'sitemap-site.xml', source: pages() })
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const body = files().get(decodeURIComponent((req.url ?? '').split('?')[0].slice(1)))
        if (body === undefined) return next()
        res.setHeader('Content-Type', 'application/json')
        res.end(body)
      })
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss(), articles()],
})
