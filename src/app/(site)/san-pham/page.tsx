import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CatalogView } from '@/components/site/catalog/CatalogView'

export const metadata: Metadata = {
  title: 'Tất cả sản phẩm',
  description: 'Thắt lưng và ví da. Lọc theo giá, màu và đặt mua qua Shopee hoặc TikTok Shop.',
  alternates: { canonical: '/san-pham' },
}

export default function ProductsPage({ searchParams }: PageProps<'/san-pham'>) {
  return (
    <div className="mx-auto max-w-[1360px] px-5 py-12 md:px-10">
      <h1 className="mb-10 font-display text-5xl tracking-tight">Tất cả sản phẩm</h1>
      <Suspense fallback={<p>Đang tải…</p>}>
        <CatalogView searchParams={searchParams} basePath="/san-pham" />
      </Suspense>
    </div>
  )
}
