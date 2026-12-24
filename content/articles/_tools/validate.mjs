// Checks every article before it can be published. Usage: node content/articles/_tools/validate.mjs
// The server's own rules are in server/articles/lib.mjs. Extra checks here: car slugs, image sizes and summary length.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { imagesOf, problems } from '../../../server/articles/lib.mjs'

const dir = join(dirname(fileURLToPath(import.meta.url)), '..')
const root = join(dir, '../..')
const cars = new Set([
  ...[...readFileSync(join(root, 'src/data/cars.ts'), 'utf8').matchAll(/slug: '([^']+)'/g)].map((m) => m[1]),
  ...JSON.parse(readFileSync(join(root, 'src/data/catalogue.json'), 'utf8')).map((c) => c.slug),
])
const KB = 1024
const imageFile = (src) => join(root, 'public', src)

let failed = 0
const files = readdirSync(dir).filter((f) => f.endsWith('.json'))
for (const file of files) {
  let errors
  try {
    const a = JSON.parse(readFileSync(join(dir, file), 'utf8'))
    errors = problems(a, { file, hasImage: (src) => existsSync(imageFile(src)) })
    if (!errors.length) {
      for (const c of a.cars) if (!cars.has(c)) errors.push(`unknown car slug: ${c}`)
      if (a.summary.length > 165) errors.push(`summary has ${a.summary.length} characters, the limit is 165`)
      for (const src of imagesOf(a)) {
        const limit = src === a.hero?.src ? 250 : 400
        if (statSync(imageFile(src)).size > limit * KB) errors.push(`${src} is over ${limit} KB`)
      }
    }
  } catch (err) {
    errors = [err.message]
  }
  if (errors.length) failed++
  console.log(errors.length ? `FAIL ${file}\n  - ${errors.join('\n  - ')}` : `ok   ${file}`)
}
console.log(`${files.length} articles, ${failed} with errors`)
process.exit(failed ? 1 : 0)
