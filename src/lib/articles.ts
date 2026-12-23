// Loads the article list once per visit, and one article at a time.
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { Article, ArticleCard, Cat, Section } from '../data/articles'
import { brandBySlug } from '../data/brands'
import type { CarModel } from '../data/cars'

async function load<T>(path: string): Promise<T | null> {
  const res = await fetch(path, { signal: AbortSignal.timeout(15_000) })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`${res.status}`)
  // A server that answers every unknown address with the home page sends HTML here.
  if (!(res.headers.get('content-type') ?? '').includes('json')) return null
  return (await res.json()) as T
}

export interface ArticleList {
  state: 'loading' | 'ready' | 'failed'
  list: ArticleCard[]
}

/** What the server put into the page it prepared for this address. */
function fromPage<T>(id: string): T | null {
  try {
    return JSON.parse(document.getElementById(id)?.textContent ?? 'null') as T | null
  } catch {
    return null
  }
}

const given = fromPage<ArticleCard[]>('article-list')
let current: ArticleList = given ? { state: 'ready', list: given } : { state: 'loading', list: [] }
let started = false
const listeners = new Set<() => void>()
const set = (next: ArticleList) => {
  current = next
  listeners.forEach((l) => l())
}

/** For the page builder, which has the articles at hand. */
export const setArticles = (list: ArticleCard[]) => set({ state: 'ready', list })

export function loadArticles() {
  started = true
  if (current.state !== 'ready') set({ state: 'loading', list: [] })
  const failed = () => current.state !== 'ready' && set({ state: 'failed', list: [] })
  load<{ articles: ArticleCard[] }>('/articles/index.json')
    .then((d) => (d ? set({ state: 'ready', list: d.articles }) : failed()))
    .catch(failed)
}

/** Every article, newest first. */
export function useArticles(): ArticleList {
  useEffect(() => {
    if (!started) loadArticles()
  }, [])
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => current,
    () => current,
  )
}

/** The page the server prepared for this address already holds its article. */
function embedded(slug: string): Article | null {
  const a = fromPage<Article>('article-data')
  return a?.slug === slug ? a : null
}

const opened = new Map<string, Article>()

/** One whole article: undefined while loading, null when there is none, 'failed' without a connection. */
export function useArticle(slug: string): { article: Article | null | undefined | 'failed'; retry: () => void } {
  const [tries, setTries] = useState(0)
  const [state, setState] = useState<{ slug: string; article: Article | null | 'failed' }>()
  const known = useMemo(() => opened.get(slug) ?? embedded(slug), [slug])
  useEffect(() => {
    if (known) return void opened.set(slug, known)
    let live = true
    load<Article>(`/articles/${encodeURIComponent(slug)}/article.json`)
      .then((article) => {
        if (article) opened.set(slug, article)
        if (live) setState({ slug, article })
      })
      .catch(() => live && setState({ slug, article: 'failed' }))
    return () => {
      live = false
    }
  }, [slug, known, tries])
  return {
    article: known ?? (state?.slug === slug ? state.article : undefined),
    retry: () => {
      setState(undefined)
      setTries((n) => n + 1)
    },
  }
}

export interface Wanted {
  /** Stories about these cars come first. */
  cars?: string[]
  /** Then stories about any car of this brand. */
  brand?: string
  /** Then stories on these topics. */
  cats?: Cat[]
  section?: Section
  /** An article that is already on the page. */
  not?: string
}

/** The articles that fit a page best. Nothing unrelated is ever added to fill the space. */
export function pick(list: ArticleCard[], cars: CarModel[], { cars: slugs = [], brand, cats = [], section, not }: Wanted, limit: number): ArticleCard[] {
  const ofBrand = new Set(brand ? cars.filter((c) => c.brand === brand).map((c) => c.slug) : [])
  const name = brand ? brandBySlug(brand)?.name.toLowerCase() : undefined
  const score = (a: ArticleCard) => {
    if (a.slug === not || (section && a.section !== section)) return 0
    const about = slugs.filter((s) => a.cars.includes(s)).length
    // The first car of a story is the one it is mostly about.
    const main = slugs.includes(a.cars[0]) ? 4 : 0
    const same = a.cars.some((s) => ofBrand.has(s)) || (name && a.title.toLowerCase().includes(name)) ? 3 : 0
    return about * 6 + main + same + (cats.includes(a.cat) ? 2 : 0)
  }
  return list
    .map((a) => ({ a, s: score(a) }))
    .filter((x) => x.s > 0)
    .sort((x, y) => y.s - x.s || y.a.date.localeCompare(x.a.date))
    .slice(0, limit)
    .map((x) => x.a)
}
