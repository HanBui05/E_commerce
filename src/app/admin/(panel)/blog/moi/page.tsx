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
      <h1 className="mb-6 text-2xl font-semibold">Viết bài</h1>
      <PostForm initial={emptyPost()} products={products} />
    </>
  )
}
