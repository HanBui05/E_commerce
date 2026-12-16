import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { SearchIcon } from '@/components/site/Icons'
import { CatalogSkeleton } from '@/components/site/catalog/CatalogView'
import { ProductGrid } from '@/components/site/catalog/ProductGrid'
import { getCategories, searchProducts } from '@/lib/sanity/queries'

export const metadata: Metadata = { title: 'Tìm kiếm', robots: { index: false, follow: true } }

type Raw = Record<string, string | string[] | undefined>
const SUGGESTIONS = ['Thắt lưng', 'Khóa kim', 'Khóa tự động', 'Ví da']

export default function SearchPage({ searchParams }: PageProps<'/tim-kiem'>) {
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Đường dẫn" className="mb-4 text-xs text-ink-3">
        <ol className="flex items-center gap-2">
          <li><Link href="/" className="hover:text-ink">Trang chủ</Link></li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-ink">Tìm kiếm</li>
        </ol>
      </nav>

      <h1 className="mb-6 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
        Tìm kiếm sản phẩm
      </h1>

      <Suspense fallback={<CatalogSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

async function Results({ searchParams }: { searchParams: Promise<Raw> }) {
  const raw = (await searchParams).q
  const q = (Array.isArray(raw) ? raw[0] : raw)?.slice(0, 100) ?? ''
  const [results, categories] = await Promise.all([
    q.trim() ? searchProducts(q) : Promise.resolve([]),
    getCategories(),
  ])

  return (
    <>
      <form method="get" action="/tim-kiem" role="search" className="mb-6 flex max-w-2xl gap-2.5">
        <div className="relative flex-1">
          <SearchIcon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
          <label htmlFor="q" className="sr-only">Từ khóa</label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Nhập tên sản phẩm hoặc mã SP (VD: TL004, ví ngang)..."
            className="h-12 w-full rounded-lg border border-border-strong bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
          />
        </div>
        <button type="submit" className="btn btn-primary h-12 shrink-0 px-6">
          Tìm kiếm
        </button>
      </form>

      <div className="mb-8 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-ink-3">Từ khóa phổ biến:</span>
        {SUGGESTIONS.map((s) => (
          <Link
            key={s}
            href={`/tim-kiem?q=${encodeURIComponent(s)}`}
            className="rounded-md border border-border bg-surface px-2.5 py-1 font-medium text-ink-2 transition-colors hover:border-border-strong hover:text-ink"
          >
            {s}
          </Link>
        ))}
      </div>

      {q.trim() ? (
        <>
          <p className="mb-6 text-sm text-ink-2">
            Tìm thấy <strong className="font-semibold text-ink tabular-nums">{results.length}</strong> kết quả cho{' '}
            <strong className="font-semibold text-ink">“{q}”</strong>
          </p>
          {results.length > 0 ? (
            <ProductGrid products={results} />
          ) : (
            <div className="rounded-2xl border border-border bg-surface px-6 py-14 text-center">
              <p className="font-display text-lg font-semibold text-ink">Không có sản phẩm khớp với “{q}”</p>
              <p className="mt-1.5 text-sm text-ink-2">
                Bạn có thể gõ không dấu, thử từ khóa ngắn hơn (như “thắt lưng”, “ví”) hoặc duyệt theo danh mục bên dưới.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <Link href="/san-pham" className="btn btn-primary h-11 px-5 text-sm">
                  Xem tất cả sản phẩm
                </Link>
                {categories.map((c) => (
                  <Link key={c._id} href={`/danh-muc/${c.slug}`} className="btn btn-secondary h-11 px-4 text-sm">
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <p className="text-sm font-semibold text-ink">Hoặc duyệt nhanh theo danh mục</p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {categories.map((c) => (
              <Link key={c._id} href={`/danh-muc/${c.slug}`} className="btn btn-secondary h-11 px-4 text-sm">
                {c.name}
              </Link>
            ))}
            <Link href="/san-pham" className="btn btn-primary h-11 px-4 text-sm">
              Xem tất cả sản phẩm
            </Link>
          </div>
        </div>
      )}
    </>
  )
}
