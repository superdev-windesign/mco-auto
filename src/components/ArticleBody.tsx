import type { Article, Block } from '../data/news'
import { Faq } from './ui'

function BlockView({ b }: { b: Block }) {
  switch (b.type) {
    case 'h2':
      return <h2 className="mt-4 text-2xl font-semibold">{b.text}</h2>
    case 'list':
      return <ul className="grid list-disc gap-2 pl-6">{b.items.map((t) => <li key={t}>{t}</li>)}</ul>
    case 'table':
      return (
        <div className="overflow-x-auto rounded-tile border border-line">
          <table className="tbl">
            <thead><tr>{b.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{b.rows.map((r) => <tr key={r.join('|')}>{r.map((c, i) => <td key={i} className={i ? '' : 'font-semibold'}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )
    case 'image':
      return (
        <figure>
          <img src={b.src} alt={b.alt} loading="lazy" className="w-full rounded-tile" />
          {b.caption && <figcaption className="mt-2 text-sm text-fg-secondary">{b.caption}</figcaption>}
        </figure>
      )
    case 'verdict':
      return (
        <div className="card p-5">
          <p className="mb-1 text-sm font-bold text-brand">Our verdict</p>
          <p className="font-medium">{b.text}</p>
        </div>
      )
    case 'faq':
      return <Faq items={b.items.map((f): [string, string] => [f.q, f.a])} />
    default:
      return <p>{b.text}</p>
  }
}

export default function ArticleBody({ article }: { article: Article }) {
  return (
    <>
      <div className="mt-4 grid gap-4 text-[17px] leading-relaxed">
        {article.body.map((b, i) => <BlockView key={i} b={b} />)}
      </div>
      {article.video && (
        <a href={article.video.url} target="_blank" rel="noreferrer" className="btn-ghost mt-6">Watch: {article.video.title}</a>
      )}
      {!!article.sources?.length && (
        <p className="mt-8 border-t border-line pt-4 text-sm text-fg-secondary">
          Sources:{' '}
          {article.sources.map((s, i) => (
            <span key={s.url}>
              {i > 0 && ', '}
              <a href={s.url} target="_blank" rel="noreferrer" className="underline hover:text-ink">{s.name}</a>
            </span>
          ))}
        </p>
      )}
    </>
  )
}
