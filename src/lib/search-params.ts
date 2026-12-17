import type { ProductFilter } from './sanity/queries'

type Sort = NonNullable<ProductFilter['sort']>
type Raw = Record<string, string | string[] | undefined>

export const SORTS: { value: string; label: string; sort: Sort }[] = [
  { value: 'noi-bat', label: 'Nổi bật', sort: 'featured' },
  { value: 'moi-nhat', label: 'Mới nhất', sort: 'newest' },
  { value: 'gia-tang', label: 'Giá tăng dần', sort: 'price-asc' },
  { value: 'gia-giam', label: 'Giá giảm dần', sort: 'price-desc' },
]

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

/** Sort and page; the filters themselves are read by parseFilters in catalog-filter.ts. */
export function parseCatalogParams(sp: Raw): { sort: Sort; page: number } {
  const out: ReturnType<typeof parseCatalogParams> = { sort: 'featured', page: 1 }
  out.sort = SORTS.find((s) => s.value === first(sp.sap_xep))?.sort ?? 'featured'
  const page = Number(first(sp.trang))
  if (Number.isInteger(page) && page > 1) out.page = page
  return out
}
