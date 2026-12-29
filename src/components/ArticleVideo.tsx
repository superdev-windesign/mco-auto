import { useState } from 'react'
import { PlayIcon } from '@agenticuix/react'
import { posterOf, youtubeId } from '../../server/articles/lib.mjs'
import { track } from '../lib/analytics'
import type { Article } from '../data/articles'

/** A YouTube video that plays inside the article. Until someone presses play only its preview picture loads, which keeps the page fast. */
export default function ArticleVideo({ video: { url, title } }: { video: NonNullable<Article['video']> }) {
  const id = youtubeId(url)
  const [playing, setPlaying] = useState(false)
  const [sharp, setSharp] = useState(true)
  if (!id) return <a href={url} target="_blank" rel="noreferrer" className="btn-ghost mt-6">Watch: {title}</a>
  return (
    <figure className="mt-6">
      <div className="relative aspect-video overflow-hidden rounded-tile border border-line bg-sunken">
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
            title={title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Play video: ${title}`}
            className="group absolute inset-0 grid place-items-center"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return
              e.preventDefault()
              setPlaying(true)
              track('video_start', { video_provider: 'youtube', video_title: title, video_url: url })
            }}
          >
            {/* The large picture is missing for some videos; YouTube then sends a tiny grey one. */}
            <img
              src={sharp ? posterOf(id).replace('hqdefault', 'maxresdefault') : posterOf(id)}
              alt=""
              onLoad={(e) => e.currentTarget.naturalWidth <= 120 && setSharp(false)}
              onError={() => setSharp(false)}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <span className="relative grid size-16 place-items-center rounded-full bg-surface text-accent-700 shadow-lg transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none">
              <PlayIcon className="size-7" aria-hidden />
            </span>
          </a>
        )}
      </div>
      <figcaption className="mt-2 text-sm text-fg-secondary">
        Video: {title}. <a href={url} target="_blank" rel="noreferrer" className="underline hover:text-fg">Open on YouTube</a>
      </figcaption>
    </figure>
  )
}
