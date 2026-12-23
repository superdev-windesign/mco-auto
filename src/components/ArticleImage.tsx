import { imageUrl, type Article, type ArticleCard } from '../data/articles'
import { useCars } from '../lib/hooks'
import CarPic, { heroImage } from './CarPic'

type Shown = Pick<Article | ArticleCard, 'cars' | 'cat' | 'hero'>

/** Soft background per kind of story, so a list of articles is easy to scan. */
const TINT: Record<string, string> = {
  'Price update': 'from-pop-orange-soft',
  Launch: 'from-pop-violet-soft',
  Facelift: 'from-pop-pink-soft',
  Sales: 'from-pop-yellow-soft',
  EV: 'from-pop-cyan-soft',
  Upcoming: 'from-pop-cyan-soft',
  Tips: 'from-pop-lime-soft',
  'Buying guide': 'from-pop-orange-soft',
  Comparison: 'from-pop-violet-soft',
  'EV guide': 'from-pop-cyan-soft',
  'Finance & insurance': 'from-pop-yellow-soft',
  Ownership: 'from-pop-pink-soft',
  Maintenance: 'from-pop-lime-soft',
  Safety: 'from-pop-cyan-soft',
  'Rules & documents': 'from-pop-orange-soft',
  Technology: 'from-pop-violet-soft',
}

/** Cover for lists: the cars in the story, standing side by side. */
function Cover({ article, className, eager }: { article: Shown; className: string; eager: boolean }) {
  const cars = useCars()
  const list = article.cars.map((s) => cars.find((c) => c.slug === s)).filter((c) => c && heroImage(c.slug)?.kind === 'cutout') as typeof cars
  if (!list.length) return null
  const [lead, second, third] = list
  return (
    <div className={`isolate overflow-hidden bg-surface bg-linear-to-br to-surface ${TINT[article.cat] ?? 'from-pop-cyan-soft'} ${className}`}>
      {second && <CarPic car={second} bare eager={eager} className={`!absolute -z-10 h-[50%] w-[48%] top-[14%] ${third ? 'left-[1%]' : 'left-[4%]'}`} />}
      {third && <CarPic car={third} bare eager={eager} className="!absolute right-[1%] top-[14%] -z-10 h-[50%] w-[48%]" />}
      <CarPic car={lead} bare eager={eager} className={`!absolute ${third ? 'bottom-[1%] left-[19%] h-[66%] w-[62%]' : second ? 'bottom-[1%] left-[35%] h-[66%] w-[62%]' : 'inset-0'}`} sizes="420px" />
    </div>
  )
}

/** On the article page: its own hero. In lists: a photo stays as it is, and a graphic gives way to the cars it covers, because small text cannot be read there. */
export default function ArticleImage({
  article,
  className = '',
  eager = false,
  rounded = false,
  showCredit = false,
}: {
  article: Shown
  className?: string
  eager?: boolean
  rounded?: boolean
  showCredit?: boolean
}) {
  const cars = useCars()
  const { hero } = article
  const drawn = article.cars.some((s) => heroImage(s)?.kind === 'cutout')
  if (!showCredit && drawn && hero?.kind !== 'photo') return <Cover article={article} className={className} eager={eager} />
  if (hero)
    return (
      <figure className={showCredit ? className.replace(/\baspect-\S+/, '') : className}>
        <img src={imageUrl(hero.src)} alt={showCredit ? hero.alt : ''} loading={eager ? 'eager' : 'lazy'} className={`h-full w-full object-cover ${rounded ? 'aspect-video rounded-tile border border-line' : ''}`} />
        {showCredit && <figcaption className="mt-2 text-sm text-fg-secondary">{hero.credit}</figcaption>}
      </figure>
    )
  const car = cars.find((c) => c.slug === article.cars[0])
  if (!car) return <div className={`grid place-items-center bg-sunken text-2xl font-semibold text-fg-tertiary ${className}`}><img src="/brand/motorcosmo-logo.svg" alt="" className="h-8" /></div>
  return <CarPic car={car} eager={eager} sizes={showCredit ? '800px' : undefined} className={className} />
}
