export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

export function lakh(l: number) {
  if (l >= 100) return `₹${(l / 100).toFixed(2).replace(/\.00$/, '')} Crore`
  return `₹${l.toFixed(2).replace(/\.00$/, '')} Lakh`
}

export function rupeesShort(n: number) {
  return lakh(n / 100000)
}

export function priceRange(p: [number, number]) {
  return p[0] === p[1] ? lakh(p[0]) : `${lakh(p[0])} – ${lakh(p[1]).replace('₹', '')}`
}

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export const monthLabel = (ym: string) => {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
}

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export const num = (n: number) => n.toLocaleString('en-IN')
