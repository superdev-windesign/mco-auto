// Checks every article before it can be published. Usage: node content/articles/_tools/validate.mjs
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = join(dirname(fileURLToPath(import.meta.url)), '..')
const root = join(dir, '../..')
const CATS = ['Launch', 'Price update', 'Facelift', 'Sales', 'EV', 'Spy shots', 'Upcoming', 'Tips']
const cars = new Set([...readFileSync(join(root, 'src/data/cars.ts'), 'utf8').matchAll(/slug: '([^']+)'/g)].map((m) => m[1]))
const str = (v) => typeof v === 'string' && v.trim().length > 0
const strs = (v) => Array.isArray(v) && v.length > 0 && v.every(str)
const BLOCKS = {
  p: (b) => str(b.text),
  h2: (b) => str(b.text),
  verdict: (b) => str(b.text),
  list: (b) => strs(b.items),
  table: (b) => strs(b.head) && Array.isArray(b.rows) && b.rows.length > 0 && b.rows.every((r) => strs(r) && r.length === b.head.length),
  image: (b) => str(b.src) && str(b.alt) && existsSync(join(root, 'public', b.src)),
  faq: (b) => Array.isArray(b.items) && b.items.length > 0 && b.items.every((f) => str(f.q) && str(f.a)),
}
const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10) // India is ahead of UTC

let failed = 0
const files = readdirSync(dir).filter((f) => f.endsWith('.json'))
for (const file of files) {
  const errors = []
  const need = (ok, msg) => ok || errors.push(msg)
  try {
    const a = JSON.parse(readFileSync(join(dir, file), 'utf8'))
    need(`${a.slug}.json` === file && /^[a-z0-9-]+$/.test(a.slug), 'slug must match the file name')
    for (const k of ['title', 'author', 'summary']) need(str(a[k]), `${k} is missing`)
    need(/^\d{4}-\d{2}-\d{2}$/.test(a.date) && !Number.isNaN(Date.parse(a.date)) && a.date <= tomorrow, 'date is invalid or in the future')
    need(CATS.includes(a.cat), `unknown category: ${a.cat}`)
    need(Array.isArray(a.cars), 'cars must be a list')
    for (const c of a.cars ?? []) need(cars.has(c), `unknown car slug: ${c}`)
    need(a.sources?.length >= 2 && a.sources.every((s) => str(s.name) && /^https:\/\//.test(s.url)), 'at least 2 sources with https links are needed')
    if (a.hero) {
      const f = join(root, 'public', a.hero.src ?? '')
      need(str(a.hero.src) && existsSync(f), 'hero image file is missing')
      need(str(a.hero.alt) && str(a.hero.credit), 'hero needs alt and credit')
      if (str(a.hero.src) && existsSync(f)) need(statSync(f).size <= 250 * 1024, 'hero is over 250 KB')
    }
    need(a.body?.length > 0, 'body is empty')
    ;(a.body ?? []).forEach((b, i) => need(BLOCKS[b.type]?.(b), `body block ${i + 1} (${b.type}) is invalid`))
  } catch (err) {
    errors.push(err.message)
  }
  if (errors.length) failed++
  console.log(errors.length ? `FAIL ${file}\n  - ${errors.join('\n  - ')}` : `ok   ${file}`)
}
console.log(`${files.length} articles, ${failed} with errors`)
process.exit(failed ? 1 : 0)
