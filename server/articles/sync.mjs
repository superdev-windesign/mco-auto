// Publishes articles by itself. Watches one branch on GitHub, takes only the article files from it,
// checks every one, and writes what the site shows into LIVE_DIR. It never touches the site's own code.
//   node sync.mjs          keep running, look every few minutes
//   node sync.mjs --once   one round, then stop
import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { byNewest, feed, imagesOf, indexNow, pathOf, problems, renderList, renderPage, sitemap, toCard } from './lib.mjs'

const MB = 1024 * 1024
const LIMITS = { json: 200 * 1024, image: 0.6 * MB, articles: 5000 }
const JSON_PATH = /^content\/articles\/([a-z0-9-]+\.json)$/
const IMAGE_PATH = /^public\/(articles\/[a-z0-9-]+\/[a-z0-9-]+\.(?:webp|jpg|png))$/

/** Git's own checksum of a file, so a cut or changed download is never published. */
export const blobSha = (buf) => createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex')

const isImage = (buf) =>
  (buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP') || buf.subarray(0, 3).toString('hex') === 'ffd8ff' || buf.subarray(0, 4).toString('hex') === '89504e47'

const readOr = (path, fallback) => readFile(path).catch(() => fallback)
const readJson = async (path, fallback) => {
  try {
    return JSON.parse(await readFile(path, 'utf8'))
  } catch {
    return fallback
  }
}

let parts = 0
async function put(path, data) {
  const buf = Buffer.from(data)
  if ((await readOr(path, null))?.equals(buf)) return false
  await mkdir(dirname(path), { recursive: true })
  // Written next to the target and then moved, so a visitor never gets half a file. The number keeps two
  // articles that use the same picture from sharing one unfinished file.
  const part = `${path}.${++parts}.tmp`
  await writeFile(part, buf)
  await rename(part, path)
  return true
}

export class Publisher {
  constructor({ repo, branch, live, cache, shell, log = console.log, api = 'https://api.github.com', raw = 'https://raw.githubusercontent.com', pause = 1000, tell = async () => {} }) {
    Object.assign(this, { repo, branch, live, cache, shell, log, api, raw, pause, tell })
    this.etag = ''
    this.commit = ''
    this.done = '' // commit + shell of the last complete round
    this.status = {}
  }

  async get(url, headers = {}) {
    return fetch(url, { headers: { 'User-Agent': 'article-publisher', ...headers }, signal: AbortSignal.timeout(30_000) })
  }

  async latestCommit() {
    const res = await this.get(`${this.api}/repos/${this.repo}/commits/${encodeURIComponent(this.branch)}`, { Accept: 'application/vnd.github.sha', ...(this.etag && { 'If-None-Match': this.etag }) })
    if (res.status === 304) return this.commit
    if (!res.ok) throw new Error(`GitHub answered ${res.status} for the branch`)
    const sha = (await res.text()).trim()
    if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error('GitHub sent no commit id')
    this.etag = res.headers.get('etag') ?? ''
    this.commit = sha
    return sha
  }

  /** The article files at one commit: path on the site → git checksum. */
  async list(commit) {
    const res = await this.get(`${this.api}/repos/${this.repo}/git/trees/${commit}?recursive=1`)
    if (!res.ok) throw new Error(`GitHub answered ${res.status} for the file list`)
    const { tree, truncated } = await res.json()
    if (truncated) throw new Error('the file list from GitHub is not complete')
    const texts = new Map()
    const images = new Map()
    for (const { path, type, mode, sha, size } of tree) {
      if (type !== 'blob' || mode === '120000') continue // no links
      const text = path.match(JSON_PATH)
      const image = path.match(IMAGE_PATH)
      if (text) texts.set(text[1], { path, sha, size })
      if (image) images.set(image[1], { path, sha, size })
    }
    if (texts.size > LIMITS.articles) throw new Error('too many articles')
    return { texts, images }
  }

  /** One file, from the cache or from GitHub. */
  async file(commit, { path, sha, size }, limit) {
    if (size > limit) throw new Error(`${path} is too big (${Math.round(size / 1024)} KB)`)
    const kept = join(this.cache, sha)
    const old = await readOr(kept, null)
    if (old && blobSha(old) === sha) return old
    for (let attempt = 1; ; attempt++) {
      const res = await this.get(`${this.raw}/${this.repo}/${commit}/${path}`).catch((err) => ({ ok: false, status: err.message }))
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer())
        if (blobSha(buf) === sha) {
          await put(kept, buf)
          return buf
        }
      }
      if (attempt === 3) throw Object.assign(new Error(`could not download ${path} (${res.status})`), { retry: true })
      await new Promise((r) => setTimeout(r, this.pause * attempt))
    }
  }

  async round() {
    const checked = new Date().toISOString()
    try {
      const commit = await this.latestCommit()
      const shell = await readFile(this.shell, 'utf8')
      const key = `${commit}:${blobSha(Buffer.from(shell))}`
      if (key !== this.done) {
        const again = await this.publish(commit, shell)
        // A file that did not arrive is tried again next time; a file that is wrong waits for a new commit.
        this.done = again ? '' : key
      }
      this.status = { ...this.status, checked, error: undefined }
    } catch (err) {
      this.status = { ...this.status, checked, error: err.message }
      this.log(`failed: ${err.message}`)
    }
    await put(join(this.live, 'articles/status.json'), JSON.stringify(this.status))
    return this.status
  }

  async publish(commit, shell) {
    const { texts, images } = await this.list(commit)
    const before = (await readJson(join(this.live, 'articles/index.json'), { articles: [] })).articles
    const onSite = new Set(before.map((a) => a.slug))
    const gone = before.filter((a) => !texts.has(`${a.slug}.json`))
    if (gone.length > 5 && gone.length > before.length / 2) throw new Error(`${gone.length} of ${before.length} articles are missing on GitHub. Nothing was changed.`)

    const ready = []
    const changed = []
    const skipped = []
    let again = false
    const todo = [...texts]
    const work = async () => {
      for (let next = todo.pop(); next; next = todo.pop()) {
        const [file, blob] = next
        const slug = file.slice(0, -5)
        try {
          const article = JSON.parse((await this.file(commit, blob, LIMITS.json)).toString('utf8'))
          const wrong = problems(article, { file, hasImage: (src) => images.has(src) })
          if (wrong.length) throw new Error(wrong.join('; '))
          const files = []
          for (const src of new Set(imagesOf(article))) {
            const buf = await this.file(commit, images.get(src), LIMITS.image)
            if (!isImage(buf)) throw new Error(`${src} is not a picture`)
            files.push([src, buf])
          }
          for (const [src, buf] of files) await put(join(this.live, src), buf)
          if (await put(join(this.live, `articles/${slug}/article.json`), JSON.stringify(article))) changed.push(pathOf(article))
          ready.push(article)
        } catch (err) {
          again ||= Boolean(err.retry)
          // The version that is already on the site stays.
          const old = onSite.has(slug) ? await readJson(join(this.live, `articles/${slug}/article.json`), null) : null
          if (old) ready.push(old)
          skipped.push({ file, problem: err.message, stays: Boolean(old) })
          this.log(`skipped ${file}: ${err.message}`)
        }
      }
    }
    await Promise.all([work(), work(), work(), work()])

    ready.sort(byNewest)
    // The site's build leaves the names of all cars next to its pages.
    const names = await readJson(join(dirname(this.shell), 'pages/names.json'), {})
    for (const a of ready) await put(join(this.live, `${pathOf(a)}.html`), renderPage(shell, a, names))
    for (const section of ['news', 'blog']) await put(join(this.live, `${section}.html`), renderList(shell, section, ready))
    await put(join(this.live, 'feed.xml'), feed(ready))
    await put(join(this.live, 'articles/index.json'), JSON.stringify({ commit, articles: ready.map(toCard) }))
    await put(join(this.live, 'sitemap-articles.xml'), sitemap(ready.map((a) => ({ path: pathOf(a), date: a.updated ?? a.date }))))
    await this.tidy(ready, new Set([...texts.values(), ...images.values()].map((f) => f.sha)))
    this.status = { commit, published: new Date().toISOString(), count: ready.length, skipped }
    // Search engines hear about new and corrected articles. If that fails they still find them in the sitemap.
    if (changed.length) await this.tell([...changed, '/news', '/blog']).then(() => this.log(`told search engines about ${changed.length} articles`), (err) => this.log(`search engines not told: ${err.message}`))
    this.log(`published ${ready.length} articles from ${commit.slice(0, 7)}, ${skipped.length} skipped`)
    return again
  }

  /** Removes articles that were taken off GitHub, and downloads nobody needs any more. */
  async tidy(ready, shas) {
    const slugs = new Set(ready.map((a) => a.slug))
    const pages = new Set(ready.map((a) => `${pathOf(a)}.html`))
    const names = (dir) => readdir(dir, { withFileTypes: true }).catch(() => [])
    for (const d of await names(join(this.live, 'articles'))) if (d.isDirectory() && !slugs.has(d.name)) await rm(join(this.live, 'articles', d.name), { recursive: true })
    for (const section of ['news', 'blog']) for (const f of await names(join(this.live, section))) if (!pages.has(`/${section}/${f.name}`)) await rm(join(this.live, section, f.name))
    for (const f of await names(this.cache)) if (!shas.has(f.name)) await rm(join(this.cache, f.name))
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { ARTICLES_REPO, ARTICLES_BRANCH = 'articles', LIVE_DIR, CACHE_DIR, SITE_SHELL, EVERY_MINUTES = '5' } = process.env
  if (!ARTICLES_REPO || !LIVE_DIR || !CACHE_DIR || !SITE_SHELL) throw new Error('Set ARTICLES_REPO, LIVE_DIR, CACHE_DIR and SITE_SHELL')
  const publisher = new Publisher({ repo: ARTICLES_REPO, branch: ARTICLES_BRANCH, live: LIVE_DIR, cache: CACHE_DIR, shell: SITE_SHELL, tell: indexNow })
  await publisher.round()
  if (!process.argv.includes('--once')) {
    let busy = false
    setInterval(async () => {
      if (busy) return
      busy = true
      await publisher.round().catch((err) => console.log(`failed: ${err.message}`))
      busy = false
    }, Number(EVERY_MINUTES) * 60_000)
    for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => process.exit(0))
  }
}
