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
      <h1 className="mb-6 text-2xl font-semibold">Thêm sản phẩm</h1>
      <ProductForm initial={emptyProduct} categories={categories} />
    </>
  )
}
