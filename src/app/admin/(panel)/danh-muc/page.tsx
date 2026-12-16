import { CategoryManager } from '@/components/admin/CategoryManager'
import { fromSanityImage } from '@/lib/admin-forms'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getAdminCategories } from '@/lib/sanity/admin-queries'

// Admin is per-request (session check), so navigations may block.
export const instant = false

export const metadata = { title: 'Danh mục' }

export default async function CategoriesPage() {
  await requireAdmin()
  const rows = await getAdminCategories()
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Danh mục</h1>
      <CategoryManager
        rows={rows.map((r) => ({ _id: r._id, _rev: r._rev, name: r.name, slug: r.slug ?? '', description: r.description ?? '', visible: r.visible, image: fromSanityImage(r.image), productCount: r.productCount }))}
      />
    </>
  )
}
