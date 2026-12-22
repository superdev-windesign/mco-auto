import { useMemo } from 'react'
import { useDB } from './store'
import { variantsOf, type Variant } from './calc'
import type { CarModel } from '../data/cars'

const vCache = new WeakMap<CarModel, Variant[]>()
export function variants(m: CarModel) {
  let v = vCache.get(m)
  if (!v) {
    v = variantsOf(m)
    vCache.set(m, v)
  }
  return v
}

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

export function useTitle(t: string) {
  useMemo(() => {
    document.title = t ? `${t} | Motor Cosmo` : 'Motor Cosmo: find the right car'
  }, [t])
}
