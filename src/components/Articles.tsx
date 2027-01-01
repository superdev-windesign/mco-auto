import { Link } from 'react-router-dom'
import { ArrowRightIcon, Button, Skeleton } from '@agenticuix/react'
import { linkTo, SECTIONS, type ArticleCard } from '../data/articles'
import { loadArticles, pick, useArticles, type Wanted } from '../lib/articles'
import { fmtDate } from '../lib/format'
import { useCars } from '../lib/hooks'
import ArticleImage from './ArticleImage'
import { Empty, SectionHead } from './ui'

/** News is about when; a guide is about how long it takes to read. */
export function ArticleMeta({ a, className = '' }: { a: ArticleCard; className?: string }) {
  return (
    <p className={`text-fg-secondary ${className}`}>
      <span className="font-semibold text-accent-700">{a.cat}</span>, {a.section === 'news' ? <time dateTime={a.date}>{fmtDate(a.date)}</time> : `${a.minutes} min read`}
    </p>
  )
}

/** One article as a card with its picture on top. */
export function ArticleTile({ a, className = '' }: { a: ArticleCard; className?: string }) {
  return (
    <Link to={linkTo(a)} className={`card-link group flex flex-col overflow-hidden ${className}`}>
      <div className="relative aspect-video overflow-hidden">
        <ArticleImage article={a} className="absolute inset-0 h-full w-full" />
      </div>
      <div className="p-4">
        <ArticleMeta a={a} className="text-[13px]" />
        <h3 className="mt-1 line-clamp-3 font-semibold leading-snug transition-colors duration-200 group-hover:text-accent-700" title={a.title}>{a.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-fg-secondary">{a.summary}</p>
      </div>
    </Link>
  )
}

/** One article as a row: a small picture and the title. */
export function ArticleRow({ a, className = '' }: { a: ArticleCard; className?: string }) {
  return (
    <Link to={linkTo(a)} className={`group flex items-center gap-3 ${className}`}>
      <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-tile border border-line">
        <ArticleImage article={a} className="absolute inset-0 h-full w-full" />
      </div>
      <div className="min-w-0">
        <ArticleMeta a={a} className="text-[13px]" />
        <p className="mt-0.5 line-clamp-2 font-semibold leading-snug transition-colors duration-200 group-hover:text-accent-700" title={a.title}>{a.title}</p>
      </div>
    </Link>
  )
}

/** The story at the top of a list. */
export function ArticleLead({ a }: { a: ArticleCard }) {
  return (
    <Link to={linkTo(a)} className="card-link group grid overflow-hidden md:grid-cols-2">
      <div className="relative aspect-video overflow-hidden md:aspect-auto md:min-h-72">
        <ArticleImage article={a} eager className="absolute inset-0 h-full w-full" />
      </div>
      <div className="self-center p-5 sm:p-8">
        <ArticleMeta a={a} className="text-sm" />
        <h2 className="mt-2 text-2xl font-semibold leading-tight transition-colors duration-200 group-hover:text-accent-700 sm:text-3xl">{a.title}</h2>
        <p className="mt-3 text-fg-secondary">{a.summary}</p>
        <p className="mt-5 flex items-center gap-1.5 font-medium text-accent-700">Read the full {a.section === 'news' ? 'story' : 'guide'} <ArrowRightIcon className="size-4" aria-hidden /></p>
      </div>
    </Link>
  )
}

export function ArticlesLoading({ lead = false, cards = 6 }: { lead?: boolean; cards?: number }) {
  return (
    <div role="status" aria-label="Loading articles">
      {lead && <Skeleton className="h-72 w-full rounded-surface" />}
      <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${lead ? 'mt-4' : ''}`}>
        {Array.from({ length: cards }, (_, i) => <Skeleton key={i} className="h-72 w-full rounded-surface" />)}
      </div>
    </div>
  )
}

export function ArticlesFailed({ retry = loadArticles }: { retry?: () => void }) {
  return (
    <Empty title="Articles did not load">
      <span className="block">Please check your internet connection.</span>
      <Button variant="secondary" className="mt-4" onPress={retry}>Try again</Button>
    </Empty>
  )
}

/** "Read this too" on any page. Shows nothing when no article fits. */
export function Reads({ title, sub, want, limit = 3, link, className = 'mt-14' }: { title: string; sub?: string; want: Wanted; limit?: number; link?: string; className?: string }) {
  const { list } = useArticles()
  const found = pick(list, useCars(), want, limit)
  if (!found.length) return null
  return (
    <section className={className}>
      <SectionHead title={title} sub={sub} link={link ?? SECTIONS[want.section ?? found[0].section].path} linkText={link ? 'View all' : want.section === 'news' ? 'All news' : 'All articles'} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {found.map((a, i) => <ArticleTile key={a.slug} a={a} className={i === 2 && found.length === 3 ? 'sm:max-lg:hidden' : ''} />)}
      </div>
    </section>
  )
}
