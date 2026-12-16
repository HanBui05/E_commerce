import { notFound } from 'next/navigation'
import { ProductForm } from '@/components/admin/ProductForm'
import { productFormValues } from '@/lib/admin-forms'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getAdminCategories, getAdminProduct } from '@/lib/sanity/admin-queries'

// Admin is per-request (session check), so navigations may block.
export const instant = false

export const metadata = { title: 'Sửa sản phẩm' }

export default async function EditProductPage({ params, searchParams }: PageProps<'/admin/san-pham/[id]'>) {
  await requireAdmin()
  const { id } = await params
  const [doc, categories, sp] = await Promise.all([getAdminProduct(id), getAdminCategories(), searchParams])
  if (!doc) notFound()
  const values = productFormValues(doc)
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">{values.name}</h1>
      <ProductForm key={id} id={id} rev={String(doc._rev)} initial={values} categories={categories} justCreated={sp.moi === '1'} />
    </>
  )
}
