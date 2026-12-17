import type { Color, ProductCard } from './sanity/types'
import { stripDiacritics } from './format'

/** Shoppers think "nâu", not "Nâu bò #6B4426": every color is filed under one or more families. */
export const COLOR_FAMILIES = [
  { value: 'den', label: 'Đen', hex: '#1E1A17', words: ['den', 'black'] },
  { value: 'nau', label: 'Nâu', hex: '#6B4426', words: ['nau', 'cafe', 'socola', 'chocolate', 'brown', 'cognac', 'tan'] },
  { value: 'xam', label: 'Xám', hex: '#7A7570', words: ['xam', 'ghi', 'grey', 'gray'] },
  { value: 'xanh', label: 'Xanh', hex: '#26375C', words: ['xanh', 'navy', 'blue', 'green'] },
  { value: 'be', label: 'Be / Kem', hex: '#D8C3A1', words: ['be', 'kem', 'beige', 'cream', 'vang'] },
  { value: 'do', label: 'Đỏ', hex: '#8A2328', words: ['do', 'red', 'burgundy'] },
  { value: 'trang', label: 'Trắng', hex: '#F4F1EA', words: ['trang', 'white'] },
] as const

/** Price buckets for this shop's range (most items 200k–1tr). */
export const PRICE_BUCKETS = [
  { value: 'duoi-300', label: 'Dưới 300.000₫', max: 299_999 },
  { value: '300-500', label: '300.000₫ – 500.000₫', min: 300_000, max: 500_000 },
  { value: '500-700', label: '500.000₫ – 700.000₫', min: 500_001, max: 700_000 },
  { value: '700-1000', label: '700.000₫ – 1.000.000₫', min: 700_001, max: 1_000_000 },
  { value: 'tren-1000', label: 'Trên 1.000.000₫', min: 1_000_001 },
] as { value: string; label: string; min?: number; max?: number }[]

export type Filters = { mau: string[]; gia?: string; size: string[] }
type Raw = Record<string, string | string[] | undefined>
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
const list = (v?: string) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean)

export function parseFilters(sp: Raw): Filters {
  const out: Filters = {
    mau: list(first(sp.mau)).filter((m) => COLOR_FAMILIES.some((f) => f.value === m)),
    size: list(first(sp.size)).filter((s) => s.length <= 30).slice(0, 10),
  }
  const gia = first(sp.gia)
  if (PRICE_BUCKETS.some((b) => b.value === gia)) out.gia = gia
  return out
}

export function colorFamilies(c: Pick<Color, 'name' | 'hex'>): string[] {
  const words = stripDiacritics(c.name).toLowerCase().split(/[^a-z]+/)
  const byName = COLOR_FAMILIES.filter((f) => f.words.some((w) => words.includes(w))).map((f) => f.value)
  return byName.length ? byName : [familyOfHex(c.hex)]
}

function familyOfHex(hex: string): string {
  const n = parseInt(hex.replace('#', ''), 16) || 0
  const [r, g, b] = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1))
  if (l < 0.16) return 'den'
  if (l > 0.88) return 'trang'
  if (s < 0.12) return 'xam'
  const h = max === r ? (60 * ((g - b) / (max - min)) + 360) % 360 : max === g ? 60 * ((b - r) / (max - min)) + 120 : 60 * ((r - g) / (max - min)) + 240
  if (h < 15 || h >= 330) return 'do'
  if (h < 55) return l > 0.65 ? 'be' : 'nau'
  if (h < 70) return 'be'
  return 'xanh'
}

type Offer = { families: string[]; size: string; price: number }

/** Everything a shopper could buy from this product: in-stock combinations with their price. */
function offers(p: ProductCard): Offer[] {
  const colors = p.colors ?? []
  const fam = (name: string) => {
    const c = colors.find((x) => x.name === name)
    return c ? colorFamilies(c) : name ? colorFamilies({ name, hex: '#808080' }) : []
  }
  if (p.variants?.length && p.variants.every((v) => v.color !== undefined)) {
    return p.variants
      .filter((v) => v.available !== false)
      .map((v) => ({ families: fam(v.color ?? ''), size: v.size ?? '', price: v.price ?? p.price }))
  }
  const cs = colors.length ? colors.map((c) => colorFamilies(c)) : [[]]
  const ss = p.sizes?.length ? p.sizes : ['']
  return cs.flatMap((families) => ss.map((size) => ({ families, size, price: p.price })))
}

function offerMatches(o: Offer, f: Filters) {
  const bucket = PRICE_BUCKETS.find((b) => b.value === f.gia)
  return (
    (f.mau.length === 0 || o.families.some((x) => f.mau.includes(x))) &&
    (f.size.length === 0 || f.size.includes(o.size)) &&
    (!bucket || (o.price >= (bucket.min ?? 0) && o.price <= (bucket.max ?? Infinity)))
  )
}

/** A product shows when one in-stock combination satisfies every active filter at once. */
export const applyFilters = <T extends ProductCard>(products: T[], f: Filters): T[] =>
  products.filter((p) => offers(p).some((o) => offerMatches(o, f)))

/**
 * Options that would still show something, each with how many products it gives given the other
 * active filters (a filter never counts against its own options, so the shopper can switch).
 */
export function facetCounts(products: ProductCard[], f: Filters) {
  const count = (g: Filters) => applyFilters(products, g).length
  const sizes = [...new Set(products.flatMap((p) => offers(p).map((o) => o.size)).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'vi', { numeric: true }),
  )
  return {
    colors: COLOR_FAMILIES.map((c) => ({ ...c, count: count({ ...f, mau: [c.value] }) })).filter((c) => c.count > 0),
    prices: PRICE_BUCKETS.map((b) => ({ ...b, count: count({ ...f, gia: b.value }) })).filter((b) => b.count > 0),
    sizes: sizes.map((s) => ({ value: s, label: s, count: count({ ...f, size: [s] }) })).filter((s) => s.count > 0),
  }
}
