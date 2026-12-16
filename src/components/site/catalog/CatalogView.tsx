import Link from 'next/link'
import { getProducts } from '@/lib/sanity/queries'
import type { Color } from '@/lib/sanity/types'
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
  const [all, filtered] = await Promise.all([getProducts({ category }), getProducts({ ...parsed, category })])
  const colors = uniqueColors(all.flatMap((p) => p.colors ?? []))
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const page = Math.min(parsed.page, totalPages)
  // shortcut: paginates in memory after fetching every match; move to GROQ slicing past ~500 products.
  const items = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const current = { gia: first(sp.gia), mau: first(sp.mau), sap_xep: first(sp.sap_xep) }

  return (
    <>
      <Filters basePath={basePath} colors={colors} current={current} />
      <p className="mb-6 text-sm text-ink-2">{filtered.length} sản phẩm</p>
      {items.length > 0 ? (
        <ProductGrid products={items} />
      ) : (
        <div className="flex flex-col items-start gap-4 py-16">
          <p>Không có sản phẩm phù hợp với bộ lọc.</p>
          <Link href={basePath} className="btn btn-ghost">Xóa bộ lọc</Link>
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} basePath={basePath} params={current} />
    </>
  )
}

function uniqueColors(colors: Color[]): Color[] {
  const seen = new Map<string, Color>()
  for (const c of colors) if (!seen.has(c.hex.toUpperCase())) seen.set(c.hex.toUpperCase(), { ...c, hex: c.hex.toUpperCase() })
  return [...seen.values()]
}
