import type { ProductFilter } from './sanity/queries'

type Sort = NonNullable<ProductFilter['sort']>
type Raw = Record<string, string | string[] | undefined>

export const PRICE_RANGES: { value: string; label: string; min?: number; max?: number }[] = [
  { value: 'duoi-500', label: 'Dưới 500.000₫', max: 499_999 },
  { value: '500-1000', label: '500.000₫ – 1.000.000₫', min: 500_000, max: 1_000_000 },
  { value: '1000-1500', label: '1.000.000₫ – 1.500.000₫', min: 1_000_000, max: 1_500_000 },
  { value: '1500-2000', label: '1.500.000₫ – 2.000.000₫', min: 1_500_000, max: 2_000_000 },
  { value: 'tren-2000', label: 'Trên 2.000.000₫', min: 2_000_000 },
]

export const SORTS: { value: string; label: string; sort: Sort }[] = [
  { value: 'noi-bat', label: 'Nổi bật', sort: 'featured' },
  { value: 'moi-nhat', label: 'Mới nhất', sort: 'newest' },
  { value: 'gia-tang', label: 'Giá tăng dần', sort: 'price-asc' },
  { value: 'gia-giam', label: 'Giá giảm dần', sort: 'price-desc' },
]

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export function parseCatalogParams(sp: Raw): { minPrice?: number; maxPrice?: number; color?: string; sort: Sort; page: number } {
  const out: ReturnType<typeof parseCatalogParams> = { sort: 'featured', page: 1 }
  const range = PRICE_RANGES.find((r) => r.value === first(sp.gia))
  if (range?.min != null) out.minPrice = range.min
  if (range?.max != null) out.maxPrice = range.max
  const color = first(sp.mau)
  if (color && /^#[0-9a-f]{6}$/i.test(color)) out.color = color.toUpperCase()
  out.sort = SORTS.find((s) => s.value === first(sp.sap_xep))?.sort ?? 'featured'
  const page = Number(first(sp.trang))
  if (Number.isInteger(page) && page > 1) out.page = page
  return out
}
