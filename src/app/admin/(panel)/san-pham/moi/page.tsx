import Link from 'next/link'
import { ProductForm } from '@/components/admin/ProductForm'
import { emptyProduct } from '@/lib/admin-forms'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getAdminCategories } from '@/lib/sanity/admin-queries'

// Admin is per-request (session check), so navigations may block.
export const instant = false

export const metadata = { title: 'Thêm sản phẩm' }

export default async function NewProductPage() {
  await requireAdmin()
  const categories = await getAdminCategories()
  return (
    <>
      <div className="mb-6">
        <Link href="/admin" className="text-xs font-medium text-ink-3 hover:text-ink">← Danh sách sản phẩm</Link>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">Thêm sản phẩm mới</h1>
      </div>
      <ProductForm initial={emptyProduct} categories={categories} />
    </>
  )
}
