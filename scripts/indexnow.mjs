// Tells Bing and the other IndexNow engines about pages on the live site. Run it after a deploy that changes many pages:
//   npm run indexnow              every page in the live sitemaps
//   npm run indexnow -- /cars     only these pages
import { indexNow, SITE } from '../server/articles/lib.mjs'

const locs = async (url) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} answered ${res.status}`)
  return [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
}
let paths = process.argv.slice(2)
if (!paths.length) for (const map of await locs(`${SITE}/sitemap.xml`)) paths.push(...(await locs(map)).filter((u) => !/\.(webp|png|jpg)$/.test(u)).map((u) => u.slice(SITE.length)))
await indexNow(paths)
console.log(`${paths.length} pages sent`)
