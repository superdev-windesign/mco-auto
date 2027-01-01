import type { ComponentType } from 'react'

export type Hue = 'pink' | 'orange' | 'yellow' | 'lime' | 'cyan' | 'violet'
export type IconType = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>

const SOFT: Record<Hue, string> = {
  pink: 'bg-pop-pink-soft text-pop-pink-text',
  orange: 'bg-pop-orange-soft text-pop-orange-text',
  yellow: 'bg-pop-yellow-soft text-pop-yellow-text',
  lime: 'bg-pop-lime-soft text-pop-lime-text',
  cyan: 'bg-pop-cyan-soft text-pop-cyan-text',
  violet: 'bg-pop-violet-soft text-pop-violet-text',
}
const SOLID: Record<Hue, string> = {
  pink: 'bg-pop-pink text-on-pop-pink',
  orange: 'bg-pop-orange text-on-pop-orange',
  yellow: 'bg-pop-yellow text-on-pop-yellow',
  lime: 'bg-pop-lime text-on-pop-lime',
  cyan: 'bg-pop-cyan text-on-pop-cyan',
  violet: 'bg-pop-violet text-on-pop-violet',
}
const SIZES = {
  sm: ['size-9 rounded-control-sm', 'size-5'],
  md: ['size-11 rounded-control-md', 'size-6'],
  lg: ['size-14 rounded-control-md', 'size-7'],
} as const

/** An icon from the design system on a bright tile, to mark a tool, a feature or a list. */
export default function IconTile({ icon: Icon, hue = 'cyan', size = 'md', solid = false }: { icon: IconType; hue?: Hue; size?: keyof typeof SIZES; solid?: boolean }) {
  const [box, glyph] = SIZES[size]
  return (
    <span className={`grid shrink-0 place-items-center ${box} ${(solid ? SOLID : SOFT)[hue]}`} aria-hidden>
      <Icon className={glyph} aria-hidden />
    </span>
  )
}
