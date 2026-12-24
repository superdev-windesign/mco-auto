// Articles are not part of the site's code. They are files (content/articles/<slug>.json) that the site loads
// when it needs them, so a new one can go live without a new build. See server/articles/README.md.
import {
  BatteryChargingIcon,
  FileCheckIcon,
  GitCompareIcon,
  KeyIcon,
  RupeeCircleIcon,
  SettingsIcon,
  ShieldCheckIcon,
  WalletIcon,
  WrenchIcon,
} from '@agenticuix/react'
import type { Hue, IconType } from '../components/IconTile'

export type Section = 'news' | 'blog'
export type NewsCat = 'Launch' | 'Price update' | 'Facelift' | 'Sales' | 'EV' | 'Spy shots' | 'Upcoming' | 'Tips'
export type BlogCat = 'Buying guide' | 'Comparison' | 'EV guide' | 'Ownership' | 'Finance & insurance' | 'Safety' | 'Maintenance' | 'Rules & documents' | 'Technology'
export type Cat = NewsCat | BlogCat

export type Block =
  | { type: 'p' | 'h2' | 'verdict'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'image'; src: string; alt: string; caption?: string }
  | { type: 'faq'; items: { q: string; a: string }[] }

interface Base {
  slug: string
  title: string
  date: string // ISO
  updated?: string // ISO, when it was corrected later
  cat: Cat
  summary: string
  cars: string[]
  author: string
  /** A photo is shown in lists too. A graphic has small text, so lists show the cars of the story instead. */
  hero?: { src: string; alt: string; credit: string; kind?: 'photo' | 'graphic' }
  tags?: string[]
}

/** What the lists know about an article. */
export interface ArticleCard extends Base {
  section: Section
  minutes: number
}

export interface Article extends Base {
  section?: Section // none means news
  body: Block[]
  sources?: { name: string; url: string }[]
  video?: { url: string; title: string }
}

export const SECTIONS: Record<Section, { name: string; path: string; title: string; sub: string; search: string }> = {
  news: { name: 'News', path: '/news', title: 'Car news', sub: 'Launches, price changes, facelifts, sales and EV updates.', search: 'Search news' },
  blog: { name: 'Blog', path: '/blog', title: 'Car blog', sub: 'Plain answers on choosing, buying, running and looking after a car in India.', search: 'Search the blog' },
}

export const NEWS_CATS: NewsCat[] = ['Launch', 'Price update', 'Facelift', 'Sales', 'EV', 'Spy shots', 'Upcoming', 'Tips']

export const BLOG_CATS: { cat: BlogCat; note: string; icon: IconType; hue: Hue }[] = [
  { cat: 'Buying guide', note: 'Pick the right car and variant', icon: KeyIcon, hue: 'orange' },
  { cat: 'Comparison', note: 'Two or more cars, one answer', icon: GitCompareIcon, hue: 'violet' },
  { cat: 'EV guide', note: 'Range, charging and real costs', icon: BatteryChargingIcon, hue: 'cyan' },
  { cat: 'Finance & insurance', note: 'Loans, EMI, cover and claims', icon: RupeeCircleIcon, hue: 'yellow' },
  { cat: 'Ownership', note: 'What a car costs to keep', icon: WalletIcon, hue: 'pink' },
  { cat: 'Maintenance', note: 'Service, tyres and care', icon: WrenchIcon, hue: 'lime' },
  { cat: 'Safety', note: 'Crash ratings and safe driving', icon: ShieldCheckIcon, hue: 'cyan' },
  { cat: 'Rules & documents', note: 'RC, licence, fines and tax', icon: FileCheckIcon, hue: 'orange' },
  { cat: 'Technology', note: 'Engines, gearboxes and features', icon: SettingsIcon, hue: 'violet' },
]

export const catsOf = (s: Section): Cat[] => (s === 'news' ? NEWS_CATS : BLOG_CATS.map((c) => c.cat))
export const linkTo = (a: { section?: Section; slug: string }) => `${SECTIONS[a.section ?? 'news'].path}/${a.slug}`
export const catLink = (section: Section, cat: Cat) => `${SECTIONS[section].path}?cat=${encodeURIComponent(cat)}`
/** An article writes "articles/x/hero.webp"; the page may be at /blog/x, so the path must start at the root. */
export const imageUrl = (src: string) => (src.startsWith('/') ? src : `/${src}`)
