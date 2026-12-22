// Articles live in content/articles/<slug>.json and are bundled at build time.
// Format and rules: content/articles/README.md. Admin edits are stored in the browser (see lib/store.ts).
export type NewsCat = 'Launch' | 'Price update' | 'Facelift' | 'Sales' | 'EV' | 'Spy shots' | 'Upcoming' | 'Tips'

export type Block =
  | { type: 'p' | 'h2' | 'verdict'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'image'; src: string; alt: string; caption?: string }
  | { type: 'faq'; items: { q: string; a: string }[] }

export interface Article {
  slug: string
  title: string
  date: string // ISO
  cat: NewsCat
  summary: string
  body: Block[]
  cars: string[]
  author: string
  hero?: { src: string; alt: string; credit: string }
  sources?: { name: string; url: string }[]
  tags?: string[]
  video?: { url: string; title: string }
}

export const ARTICLES: Article[] = Object.values(
  import.meta.glob<Article>('../../content/articles/*.json', { eager: true, import: 'default' }),
).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))

/** Plain-text form used by the admin editor: paragraphs and "## headings" as text, other blocks as JSON. */
export const bodyToText = (body: Block[]) =>
  body.map((b) => (b.type === 'p' ? b.text : b.type === 'h2' ? `## ${b.text}` : JSON.stringify(b))).join('\n\n')

export function textToBody(text: string): Block[] {
  return text
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s): Block => {
      if (s.startsWith('## ')) return { type: 'h2', text: s.slice(3) }
      if (s.startsWith('{"type":')) {
        try {
          return JSON.parse(s) as Block
        } catch {
          /* keep it as text */
        }
      }
      return { type: 'p', text: s }
    })
}
