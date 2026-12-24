export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

export function lakh(l: number) {
  if (l >= 100) return `₹${(l / 100).toFixed(2).replace(/\.00$/, '')} Crore`
  return `₹${l.toFixed(2).replace(/\.00$/, '')} Lakh`
}

export function rupeesShort(n: number) {
  return lakh(n / 100000)
}

export function priceRange(p: [number, number]) {
  if (p[0] === p[1]) return lakh(p[0])
  const [a, b] = [lakh(p[0]), lakh(p[1]).replace('₹', '')]
  // Say the unit once when both ends share it: ₹7.45 – 14.57 Lakh
  return `${a.split(' ')[1] === b.split(' ')[1] ? a.split(' ')[0] : a} – ${b}`
}

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export const monthLabel = (ym: string) => {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
}

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export const num = (n: number) => n.toLocaleString('en-IN')

/** JSON for a <script> tag: "<" is escaped so that no text can end the script. */
export const jsonForScript = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c')
