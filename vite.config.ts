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
  return {
    name: 'articles',
    generateBundle() {
      for (const [fileName, source] of files()) this.emitFile({ type: 'asset', fileName, source })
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

// `npm run build` runs this twice: once for the browser (dist), then for src/prerender.tsx (.prerender), which writes dist/pages.
export default defineConfig(({ isSsrBuild }) => ({
  base: '/',
  plugins: isSsrBuild ? [react()] : [react(), tailwindcss(), articles()],
  build: isSsrBuild ? { outDir: '.prerender', copyPublicDir: false } : {},
}))
