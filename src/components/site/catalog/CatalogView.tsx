import Link from 'next/link'
import { getCategories, getProducts } from '@/lib/sanity/queries'
import { applyFilters, facetCounts, parseFilters } from '@/lib/catalog-filter'
import { parseCatalogParams } from '@/lib/search-params'
import { Filters } from './Filters'
import { Pagination } from './Pagination'
import { ProductGrid } from './ProductGrid'

const PER_PAGE = 24
type Raw = Record<string, string | string[] | undefined>
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export async function CatalogView({ searchParams, basePath, category }: { searchParams: Promise<Raw>; basePath: string; category?: string }) {
  const sp = await searchParams
  const parsed = parseCatalogParams(sp)
  const filters = parseFilters(sp)
  // shortcut: filters in memory over every product of the category; move to GROQ past ~500 products.
  const [all, categories] = await Promise.all([getProducts({ category, sort: parsed.sort }), getCategories()])
  const filtered = applyFilters(all, filters)
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const page = Math.min(parsed.page, totalPages)
  const items = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const current = { mau: filters.mau.join(',') || undefined, gia: filters.gia, size: filters.size.join(',') || undefined, sap_xep: first(sp.sap_xep) }

  return (
    <>
      <Filters
        basePath={basePath}
        categories={categories}
        activeCategory={category}
        facets={facetCounts(all, filters)}
        current={current}
        totalCount={filtered.length}
      />

      {items.length > 0 ? (
        // Keyed by the filters so a new result set fades in instead of swapping abruptly.
        <div key={JSON.stringify([current, page])} className="animate-photo-in">
          <ProductGrid products={items} />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-16 text-center">
          <p className="font-display text-lg font-semibold text-ink">Không tìm thấy sản phẩm phù hợp</p>
          <p className="mt-1.5 max-w-md text-sm text-ink-2">
            Thử bỏ bớt một bộ lọc hoặc chọn màu, khoảng giá khác.
          </p>
          <Link href={basePath} className="btn btn-primary mt-6 h-11 px-5 text-sm">
            Xóa bộ lọc
          </Link>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} basePath={basePath} params={current} />
    </>
  )
}

export function CatalogSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-label="Đang tải danh sách sản phẩm">
      <div className="h-14 rounded-xl skeleton-shimmer" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="aspect-[4/5] w-full rounded-xl skeleton-shimmer" />
            <div className="h-4 w-3/4 rounded skeleton-shimmer" />
            <div className="h-4 w-1/2 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  )
}

