import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PostForm } from '@/components/admin/PostForm'
import { postFormValues } from '@/lib/admin-forms'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getAdminPost, getProductOptions } from '@/lib/sanity/admin-queries'

// Admin is per-request (session check), so navigations may block.
export const instant = false

export const metadata = { title: 'Sửa bài viết' }

export default async function EditPostPage({ params, searchParams }: PageProps<'/admin/blog/[id]'>) {
  await requireAdmin()
  const { id } = await params
  const [doc, products, sp] = await Promise.all([getAdminPost(id), getProductOptions(), searchParams])
  if (!doc) notFound()
  const values = postFormValues(doc)
  return (
    <>
      <div className="mb-6">
        <Link href="/admin/blog" className="text-xs font-medium text-ink-3 hover:text-ink">← Danh sách bài viết</Link>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">{values.title}</h1>
      </div>
      <PostForm key={id} id={id} rev={String(doc._rev)} initial={values} products={products} justCreated={sp.moi === '1'} />
    </>
  )
}
