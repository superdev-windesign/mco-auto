import type { Article, ArticleCard, Section } from '../../src/data/articles'

export const SITE: string
export const CATEGORIES: { news: string[]; blog: string[] }
export function problems(article: unknown, options: { file: string; hasImage: (path: string) => boolean; today?: Date }): string[]
export function toCard(article: Article): ArticleCard
export function byNewest(a: { date: string; slug: string }, b: { date: string; slug: string }): number
export function pathOf(article: { section?: Section; slug: string }): string
export function anchorOf(text: string): string
export function sitemap(entries: { path: string; date?: string }[]): string
