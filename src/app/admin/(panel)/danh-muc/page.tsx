import { FreshOnVisit } from '@/components/admin/FreshOnVisit'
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
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink">Danh mục</h1>
        <p className="mt-0.5 text-sm text-ink-2">Tổ chức nhóm sản phẩm và sắp xếp thứ tự hiển thị trên menu.</p>
      </div>
      <FreshOnVisit>
        <CategoryManager
          rows={rows.map((r) => ({ _id: r._id, _rev: r._rev, name: r.name, slug: r.slug ?? '', description: r.description ?? '', visible: r.visible, image: fromSanityImage(r.image), productCount: r.productCount }))}
        />
      </FreshOnVisit>
    </>
  )
}
