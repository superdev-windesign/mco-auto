import type { Body } from '../data/cars'

// Original MCO Auto side-profile illustrations, one per body style.
interface Shape {
  body: string
  glass: string
  pillar: number
  wheels: [number, number]
  r: number
  lamp: [number, number]
  tail: [number, number]
}

const SHAPES: Record<Body, Shape> = {
  hatchback: {
    body: 'M34,112 L34,92 Q36,80 54,77 L112,71 Q142,45 176,39 L262,37 Q296,39 324,70 L356,77 Q370,81 370,96 L370,112 Z',
    glass: 'M124,72 Q150,49 180,45 L258,44 Q284,46 304,70 Z',
    pillar: 222, wheels: [100, 300], r: 25, lamp: [56, 84], tail: [356, 84],
  },
  sedan: {
    body: 'M18,110 L18,93 Q20,83 40,80 L106,73 Q138,46 174,40 L244,39 Q276,41 302,66 L362,71 Q382,74 384,90 L384,110 Z',
    glass: 'M120,73 Q146,50 176,46 L240,45 Q264,47 288,67 Z',
    pillar: 210, wheels: [88, 316], r: 25, lamp: [40, 87], tail: [366, 80],
  },
  'compact-suv': {
    body: 'M36,114 L36,84 Q38,72 56,68 L108,63 Q126,38 148,34 L308,32 Q328,33 336,52 L350,70 Q362,75 362,92 L362,114 Z',
    glass: 'M120,63 Q134,42 152,40 L302,39 Q318,40 324,56 L330,64 Z',
    pillar: 228, wheels: [102, 296], r: 27, lamp: [58, 76], tail: [348, 76],
  },
  suv: {
    body: 'M22,114 L22,82 Q24,70 44,66 L98,62 Q116,34 140,30 L332,28 Q352,29 360,48 L372,68 Q380,74 380,92 L380,114 Z',
    glass: 'M112,62 Q126,38 146,36 L326,35 Q342,36 348,52 L354,62 Z',
    pillar: 236, wheels: [90, 314], r: 28, lamp: [46, 75], tail: [366, 76],
  },
  muv: {
    body: 'M20,114 L20,86 Q22,74 42,70 L92,64 Q118,36 146,32 L340,30 Q358,31 364,50 L376,70 Q382,76 382,94 L382,114 Z',
    glass: 'M106,64 Q128,40 150,38 L334,37 Q348,38 352,54 L358,64 Z',
    pillar: 230, wheels: [86, 318], r: 27, lamp: [44, 79], tail: [368, 78],
  },
  coupe: {
    body: 'M20,112 L20,98 Q24,88 50,84 L130,76 Q172,52 212,49 L262,51 Q300,57 342,80 L370,86 Q384,90 384,102 L384,112 Z',
    glass: 'M146,76 Q178,57 212,55 L258,56 Q286,61 314,78 Z',
    pillar: 236, wheels: [88, 320], r: 24, lamp: [50, 92], tail: [372, 92],
  },
  pickup: {
    body: 'M22,114 L22,82 Q24,70 44,66 L98,62 Q116,34 140,30 L230,29 L236,62 L380,62 L380,114 Z',
    glass: 'M112,62 Q126,38 146,36 L224,36 L228,62 Z',
    pillar: 180, wheels: [90, 314], r: 28, lamp: [46, 75], tail: [372, 72],
  },
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)))
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`
}

export default function CarArt({ body, color = '#c0212b', className = '', label }: { body: Body; color?: string; className?: string; label?: string }) {
  const s = SHAPES[body] ?? SHAPES.hatchback
  const id = 'g' + body + color.slice(1)
  const light = parseInt(color.slice(1), 16) > 0xd0d0d0
  return (
    <svg viewBox="0 0 400 150" className={className} role="img" aria-label={label ?? `${body} illustration`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(color, 0.16)} />
          <stop offset="0.55" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.18)} />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="138" rx="178" ry="8" fill="#000" opacity="0.13" />
      <path d={s.body} fill={`url(#${id})`} stroke={light ? '#b8bbc0' : shade(color, -0.25)} strokeWidth="1.2" />
      <path d={s.glass} fill="#1d2430" opacity="0.92" />
      <rect x={s.pillar} y="30" width="6" height="45" fill={shade(color, -0.1)} />
      <path d={`M${s.wheels[0] - 40},${92} L${s.wheels[1] + 40},${92}`} stroke={shade(color, 0.28)} strokeWidth="1.5" opacity="0.7" />
      <rect x={s.lamp[0] - 4} y={s.lamp[1]} width="16" height="6" rx="3" fill="#fff6c9" />
      <rect x={s.tail[0] - 8} y={s.tail[1]} width="12" height="7" rx="3" fill="#d7262f" />
      {s.wheels.map((x) => (
        <g key={x}>
          <circle cx={x} cy={114} r={s.r + 4} fill="#16181c" />
          <circle cx={x} cy={114} r={s.r} fill="#23262c" />
          <circle cx={x} cy={114} r={s.r * 0.6} fill="#c9ccd1" />
          {[0, 72, 144, 216, 288].map((a) => (
            <rect key={a} x={x - 2} y={114 - s.r * 0.58} width="4" height={s.r * 0.58} fill="#8d9199" transform={`rotate(${a} ${x} 114)`} />
          ))}
          <circle cx={x} cy={114} r={s.r * 0.18} fill="#5b5f66" />
        </g>
      ))}
    </svg>
  )
}
