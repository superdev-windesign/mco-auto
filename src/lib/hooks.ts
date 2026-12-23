import { useMemo } from 'react'
import { useDB } from './store'
import { variantsOf, type Variant } from './calc'
import type { CarModel } from '../data/cars'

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

const ABOUT = 'Motor Cosmo: answer 5 questions and find the car that fits you. New car prices, on-road price in your state, comparisons, EMI and car news.'

/** The tab title, and the line search engines show under it. */
export function useTitle(t: string, description = ABOUT) {
  useMemo(() => {
    document.title = t ? `${t} | Motor Cosmo` : 'Motor Cosmo: find the right car'
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [t, description])
}
