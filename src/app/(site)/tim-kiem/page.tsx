import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ProductGrid } from '@/components/site/catalog/ProductGrid'
import { searchProducts } from '@/lib/sanity/queries'

export const metadata: Metadata = { title: 'Tìm kiếm', robots: { index: false, follow: true } }

type Raw = Record<string, string | string[] | undefined>

export default function SearchPage({ searchParams }: PageProps<'/tim-kiem'>) {
  return (
    <div className="mx-auto max-w-[1360px] px-5 py-12 md:px-10">
      <h1 className="mb-8 font-display text-5xl tracking-tight">Tìm kiếm</h1>
      <Suspense fallback={<p>Đang tải…</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

async function Results({ searchParams }: { searchParams: Promise<Raw> }) {
  const raw = (await searchParams).q
  const q = (Array.isArray(raw) ? raw[0] : raw)?.slice(0, 100) ?? ''
  const results = q.trim() ? await searchProducts(q) : []
  return (
    <>
      <form method="get" action="/tim-kiem" role="search" className="mb-10 flex max-w-xl gap-2">
        <label htmlFor="q" className="sr-only">Từ khóa</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Tên hoặc mã sản phẩm" className="h-12 flex-1 border border-ink/30 bg-stone px-4" />
        <button type="submit" className="btn btn-dark">Tìm</button>
      </form>
      {q.trim() && <p className="mb-6 text-sm text-ink-2">{results.length} kết quả cho “{q}”</p>}
      {results.length > 0 ? <ProductGrid products={results} /> : q.trim() ? <p>Không tìm thấy sản phẩm. Thử từ khóa ngắn hơn hoặc mã sản phẩm.</p> : null}
    </>
  )
}
