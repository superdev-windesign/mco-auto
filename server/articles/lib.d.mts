import type { Article, ArticleCard, Section } from '../../src/data/articles'

export const SITE: string
export const CATEGORIES: { news: string[]; blog: string[] }
export function problems(article: unknown, options: { file: string; hasImage: (path: string) => boolean; today?: Date }): string[]
export function toCard(article: Article): ArticleCard
export function byNewest(a: { date: string; slug: string }, b: { date: string; slug: string }): number
export function pathOf(article: { section?: Section; slug: string }): string
export function youtubeId(url: string): string | null
export function posterOf(id: string): string
export function anchorOf(text: string): string
export function fullTitle(title: string): string
export const LISTS: Record<Section, [title: string, description: string, heading: string]>
export function sitemap(entries: { path: string; date?: string; image?: string }[]): string
export function renderPage(shell: string, article: Article, names?: Record<string, string>): string
export function renderList(shell: string, section: Section, articles: Article[]): string
export function feed(articles: Article[]): string
export function fillShell(
  shell: string,
  page: { title: string; description: string; path: string; image?: string; type?: string; index?: boolean; ld?: object[]; meta?: [string, string, string][]; extra?: string; body: string },
): string
export function indexNow(paths: string[], options?: { api?: string }): Promise<void>
