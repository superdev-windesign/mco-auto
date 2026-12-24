import { useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { useDB } from './store'
import { variantsOf, type Variant } from './calc'
import type { CarModel } from '../data/cars'
import { fullTitle } from '../../server/articles/lib.mjs'
import { ABOUT, seoFor } from './seo'

export const variants = variantsOf

export const useCars = () => useDB((d) => d.cars)
export const useStateCode = () => useDB((d) => d.stateCode)

export function useCar(slug: string | undefined) {
  const cars = useCars()
  return useMemo(() => cars.find((c) => c.slug === slug) ?? null, [cars, slug])
}

export function findVariant(cars: CarModel[], id: string): { car: CarModel; variant: Variant } | null {
  const slug = id.split('--')[0]
  const car = cars.find((c) => c.slug === slug)
  if (!car) return null
  const variant = variants(car).find((v) => v.id === id) ?? variants(car)[0]
  return variant ? { car, variant } : null
}

/**
 * The tab title, and the line search engines show under it. Pages listed in lib/seo.ts take both from there,
 * so the title here is for the rest: filtered lists (/cars?status=new), articles and private pages.
 */
export function useTitle(t: string, description = ABOUT) {
  const { pathname, search } = useLocation()
  useMemo(() => {
    if (typeof document === 'undefined') return
    const seo = search ? null : seoFor(pathname)
    document.title = seo?.title ?? (t ? fullTitle(t) : 'Motor Cosmo: find the right car')
    document.querySelector('meta[name="description"]')?.setAttribute('content', seo?.description ?? description)
  }, [t, description, pathname, search])
}
