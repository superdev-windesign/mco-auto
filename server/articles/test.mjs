// node --test server/articles/test.mjs
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, beforeEach, test } from 'node:test'
import { problems, renderPage, toCard, youtubeId } from './lib.mjs'
import { blobSha, Publisher } from './sync.mjs'

const WEBP = Buffer.from('RIFF\0\0\0\0WEBPVP8 ', 'latin1')
const SHELL = '<html><head><title>Site</title><meta name="description" content="x" /></head><body><div id="root"></div></body></html>'
const article = (slug, more = {}) => ({
  slug,
  section: 'blog',
  title: `About ${slug}`,
  date: '2026-12-20',
  cat: 'Buying guide',
  author: 'Motor Cosmo Desk',
  summary: 'A short summary.',
  cars: ['tata-nexon'],
  hero: { src: `articles/${slug}/hero.webp`, alt: 'A car', credit: 'Graphic: Motor Cosmo' },
  sources: [{ name: 'A', url: 'https://a.example/1' }, { name: 'B', url: 'https://b.example/2' }],
  body: [{ type: 'p', text: 'Hello there.' }],
  ...more,
})

// A pretend GitHub: `files` is what the branch holds.
let files, broken, calls, server, base
before(async () => {
  server = createServer((req, res) => {
    calls.push(req.url)
    const commit = blobSha(Buffer.from([...files].map(([p, b]) => p + blobSha(b)).join()))
    if (req.url.includes('/commits/')) {
      if (req.headers['if-none-match'] === commit) return res.writeHead(304).end()
      return res.writeHead(200, { etag: commit }).end(commit)
    }
    if (req.url.includes('/git/trees/')) return res.end(JSON.stringify({ truncated: false, tree: [...files].map(([path, b]) => ({ path, type: 'blob', mode: '100644', sha: blobSha(b), size: b.length })) }))
    const path = decodeURIComponent(req.url.split('/').slice(4).join('/'))
    if (broken.has(path)) return res.end('half a file')
    return files.has(path) ? res.end(files.get(path)) : res.writeHead(404).end()
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  base = `http://127.0.0.1:${server.address().port}`
})
after(() => server.close())
beforeEach(() => {
  files = new Map()
  broken = new Set()
  calls = []
})

const push = (a) => {
  files.set(`content/articles/${a.slug}.json`, Buffer.from(JSON.stringify(a)))
  files.set(`public/articles/${a.slug}/hero.webp`, WEBP)
}
function setup() {
  const dir = mkdtempSync(join(tmpdir(), 'articles-'))
  writeFileSync(join(dir, 'index.html'), SHELL)
  const live = join(dir, 'live')
  const p = new Publisher({ repo: 'o/r', branch: 'articles', live, cache: join(dir, 'cache'), shell: join(dir, 'index.html'), log: () => {}, api: base, raw: base, pause: 1 })
  const read = (f) => readFileSync(join(live, f), 'utf8')
  return { p, dir, live, read, slugs: () => JSON.parse(read('articles/index.json')).articles.map((a) => a.slug) }
}

test('publishes article, picture, page, list and sitemap', async () => {
  push(article('one'))
  push(article('two', { section: undefined, cat: 'Launch', date: '2026-12-21' }))
  const { p, read, slugs } = setup()
  const status = await p.round()
  assert.equal(status.count, 2)
  assert.deepEqual(slugs(), ['two', 'one'])
  assert.match(read('blog/one.html'), /<title>About one \| Motor Cosmo<\/title>/)
  assert.match(read('news/two.html'), /NewsArticle/)
  assert.match(read('sitemap-articles.xml'), /motorcosmo\.in\/blog\/one</)
  assert.equal(JSON.parse(read('articles/one/article.json')).title, 'About one')
  assert.equal(read('articles/one/hero.webp').slice(0, 4), 'RIFF')
  assert.match(read('blog.html'), /href="\/blog\/one"/)
  assert.doesNotMatch(read('blog.html'), /\/news\/two"/)
  assert.deepEqual(JSON.parse(read('blog.html').match(/id="article-list">([^<]+)</)[1]).map((a) => a.slug), ['one'])
  assert.match(read('feed.xml'), /<link>https:\/\/motorcosmo\.in\/news\/two<\/link>/)
})

test('search engines hear about new and changed articles only, and a failure there does not stop publishing', async () => {
  push(article('one'))
  const { p, slugs } = setup()
  const told = []
  p.tell = async (paths) => void told.push(paths)
  await p.round()
  assert.deepEqual(told, [['/blog/one', '/news', '/blog']])
  writeFileSync(p.shell, SHELL.replace('Site', 'New site'))
  await p.round()
  assert.equal(told.length, 1)
  p.tell = async () => {
    throw new Error('down')
  }
  push(article('two'))
  assert.equal((await p.round()).error, undefined)
  assert.deepEqual(slugs(), ['one', 'two'])
})

test('a YouTube video shows in the page, and only real YouTube links count', () => {
  const page = (url) => renderPage(SHELL, { ...article('one'), video: { url, title: 'Teaser' } })
  assert.match(page('https://www.youtube.com/watch?v=FHlPpsaXXvo'), /i\.ytimg\.com\/vi\/FHlPpsaXXvo\/hqdefault\.jpg/)
  assert.match(page('https://example.com/v'), /href="https:\/\/example\.com\/v"[^>]*><span[^>]*>Watch: Teaser/)
  assert.equal(youtubeId('https://youtu.be/FHlPpsaXXvo?t=5'), 'FHlPpsaXXvo')
  for (const url of ['https://youtube.com.evil.com/watch?v=FHlPpsaXXvo', 'https://www.youtube.com/watch?v="><script>', 'https://www.youtube.com/watch', 'https://', 'https://www.youtube.com/shorts/FHlPpsaXXvo']) assert.equal(youtubeId(url), null)
})

test('cars of a story become links when the build says their names', () => {
  const html = renderPage(SHELL, article('one'), { 'tata-nexon': 'Tata Nexon' })
  assert.match(html, /<a href="\/car\/tata-nexon"[^>]*>Tata Nexon<\/a>/)
  assert.doesNotMatch(renderPage(SHELL, article('one')), /\/car\/tata-nexon"/)
})

test('does nothing when nothing changed, and rebuilds pages after a site deploy', async () => {
  push(article('one'))
  const { p, dir, read } = setup()
  await p.round()
  calls = []
  await p.round()
  assert.deepEqual(calls.length, 1) // only "is there a new commit?"
  writeFileSync(join(dir, 'index.html'), SHELL.replace('</body>', '<script src="/assets/new.js"></script></body>'))
  await p.round()
  assert.match(read('blog/one.html'), /assets\/new\.js/)
})

test('a wrong article is skipped and the old version stays', async () => {
  push(article('one'))
  const { p, read, slugs } = setup()
  await p.round()
  push(article('one', { title: 'Newer', sources: [{ name: 'A', url: 'javascript:alert(1)' }, { name: 'B', url: 'https://b.example' }] }))
  push(article('bad', { cat: 'Nonsense' }))
  const status = await p.round()
  assert.deepEqual(slugs(), ['one'])
  assert.match(read('blog/one.html'), /About one/)
  assert.deepEqual(status.skipped.map((s) => [s.file, s.stays]).sort(), [['bad.json', false], ['one.json', true]])
})

test('a download that does not match its checksum is not published, and is tried again', async () => {
  push(article('one'))
  broken.add('public/articles/one/hero.webp')
  const { p, slugs } = setup()
  await p.round()
  assert.deepEqual(slugs(), [])
  broken.clear()
  await p.round()
  assert.deepEqual(slugs(), ['one'])
})

test('a removed article goes away, but a mass removal is refused', async () => {
  for (let i = 0; i < 12; i++) push(article(`a-${i}`))
  const { p, live, slugs } = setup()
  await p.round()
  files.delete('content/articles/a-0.json')
  await p.round()
  assert.equal(slugs().length, 11)
  assert.equal(existsSync(join(live, 'blog/a-0.html')), false)
  assert.equal(existsSync(join(live, 'articles/a-0')), false)
  files.clear()
  const status = await p.round()
  assert.match(status.error, /Nothing was changed/)
  assert.equal(slugs().length, 11)
})

test('takes nothing but article files from the branch', async () => {
  push(article('one'))
  files.set('index.html', Buffer.from('evil'))
  files.set('public/articles/one/run.html', Buffer.from('<script>evil</script>'))
  files.set('content/articles/_tools/x.json', Buffer.from('{}'))
  const { p, live, slugs } = setup()
  await p.round()
  assert.deepEqual(slugs(), ['one'])
  assert.equal(existsSync(join(live, 'articles/one/run.html')), false)
  assert.ok(!calls.some((c) => c.endsWith('index.html') || c.endsWith('run.html') || c.includes('_tools')))
})

test('a text file with a picture name is refused', async () => {
  push(article('one'))
  files.set('public/articles/one/hero.webp', Buffer.from('<svg onload=alert(1)>'))
  const { p } = setup()
  const status = await p.round()
  assert.match(status.skipped[0].problem, /not a picture/)
})

test('a page cannot be broken by text inside an article', () => {
  const html = renderPage(SHELL, article('one', { title: '</script><script>alert(1)</script>', summary: '"><img src=x onerror=alert(1)> $& costs', body: [{ type: 'p', text: '<b>&</b>' }] }))
  assert.ok(!html.includes('<script>alert'))
  assert.ok(!html.includes('<img src=x'))
  assert.ok(html.includes('$&#38; costs') || html.includes('$&amp; costs'))
  const data = html.match(/id="article-data">(.*?)<\/script>/s)[1]
  assert.equal(JSON.parse(data).title, '</script><script>alert(1)</script>')
})

test('the rules: section, category, image folder, dates', () => {
  const check = (more) => problems(article('one', more), { file: 'one.json', hasImage: () => true, today: new Date('2026-12-23') })
  assert.deepEqual(check({}), [])
  assert.deepEqual(check({ section: undefined, cat: 'Tips' }), [])
  assert.equal(check({ section: 'news' }).length, 1) // a blog category in news
  assert.equal(check({ section: 'constructor' }).length, 1)
  assert.equal(check({ date: '2027-01-02' }).length, 1)
  assert.equal(check({ hero: { src: 'articles/other/hero.webp', alt: 'a', credit: 'b' } }).length, 1)
  assert.equal(check({ hero: { src: 'articles/one/../../x.webp', alt: 'a', credit: 'b' } }).length, 1)
  assert.equal(toCard(article('one')).body, undefined)
})
