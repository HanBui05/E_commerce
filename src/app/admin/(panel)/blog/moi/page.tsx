import { FreshOnVisit } from '@/components/admin/FreshOnVisit'
import { PostForm } from '@/components/admin/PostForm'
import { emptyPost } from '@/lib/admin-forms'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getProductOptions } from '@/lib/sanity/admin-queries'

// Admin is per-request (session check), so navigations may block.
export const instant = false

export const metadata = { title: 'Viết bài' }

export default async function NewPostPage() {
  await requireAdmin()
  const products = await getProductOptions()
  return (
    <>
      <div className="mb-6">
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">Viết bài mới</h1>
      </div>
      <FreshOnVisit>
        <PostForm initial={emptyPost()} products={products} />
      </FreshOnVisit>
    </>
  )
}
