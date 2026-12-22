import type { Article } from '../data/news'
import { useCars } from '../lib/hooks'
import CarPic from './CarPic'

/** An article's own hero, or a photo of the first car it covers. */
export default function ArticleImage({
  article,
  className = '',
  eager = false,
  rounded = false,
  showCredit = false,
}: {
  article: Article
  className?: string
  eager?: boolean
  rounded?: boolean
  showCredit?: boolean
}) {
  const cars = useCars()
  const { hero } = article
  if (hero)
    return (
      <figure className={showCredit ? className.replace(/\baspect-\S+/, '') : className}>
        <img src={hero.src} alt={showCredit ? hero.alt : ''} loading={eager ? 'eager' : 'lazy'} className={`h-full w-full object-cover ${rounded ? 'aspect-video rounded-tile border border-line' : ''}`} />
        {showCredit && <figcaption className="mt-2 text-sm text-fg-secondary">{hero.credit}</figcaption>}
      </figure>
    )
  const car = cars.find((c) => c.slug === article.cars[0])
  if (!car) return <div className={`grid place-items-center bg-sunken text-2xl font-semibold text-fg-tertiary ${className}`}>MCO Auto</div>
  return <CarPic car={car} eager={eager} rounded={rounded} showCredit={showCredit} sizes={showCredit ? '800px' : undefined} className={className} />
}
