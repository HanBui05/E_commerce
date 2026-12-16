import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { CatalogSkeleton, CatalogView } from '@/components/site/catalog/CatalogView'

export const metadata: Metadata = {
  title: 'Tất cả sản phẩm',
  description: 'Thắt lưng và ví da. Lọc theo giá, màu và đặt mua qua Shopee hoặc TikTok Shop.',
  alternates: { canonical: '/san-pham' },
}

export default function ProductsPage({ searchParams }: PageProps<'/san-pham'>) {
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Đường dẫn" className="mb-4 text-xs text-ink-3">
        <ol className="flex items-center gap-2">
          <li><Link href="/" className="hover:text-ink">Trang chủ</Link></li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-ink">Tất cả sản phẩm</li>
        </ol>
      </nav>

      <header className="mb-8 border-b border-border pb-6">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
          Tất cả sản phẩm
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-2">
          Khám phá toàn bộ các mẫu thắt lưng và ví da. Chọn lọc theo khoảng giá hoặc màu sắc để tìm mẫu phù hợp.
        </p>
      </header>

      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogView searchParams={searchParams} basePath="/san-pham" />
      </Suspense>
    </div>
  )
}
