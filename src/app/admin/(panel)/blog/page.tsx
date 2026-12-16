import Link from 'next/link'
import { PostTable } from '@/components/admin/PostTable'
import { requireAdmin } from '@/lib/auth/require-admin'
import { normalizeSearch } from '@/lib/format'
import { getAdminPosts } from '@/lib/sanity/admin-queries'

// Admin is per-request (session check), so navigations may block.
export const instant = false

export const metadata = { title: 'Blog' }

export default async function AdminBlogPage({ searchParams }: PageProps<'/admin/blog'>) {
  await requireAdmin()
  const [posts, sp] = await Promise.all([getAdminPosts(), searchParams])
  const q = typeof sp.q === 'string' ? sp.q.slice(0, 100) : ''
  const status = typeof sp.trang_thai === 'string' ? sp.trang_thai : ''
  const needle = normalizeSearch(q)
  const rows = posts.filter(
    (p) => (!needle || normalizeSearch(p.title).includes(needle)) && (status === 'da-dang' ? p.visible : status === 'nhap' ? !p.visible : true),
  )
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Blog</h1>
        <Link href="/admin/blog/moi" className="btn btn-dark">+ Viết bài</Link>
      </div>
      <form className="mb-4 flex flex-wrap gap-2" role="search">
        <label className="sr-only" htmlFor="q">Tìm bài viết</label>
        <input id="q" name="q" defaultValue={q} placeholder="Tìm theo tiêu đề" className="h-11 border border-ink/25 bg-white px-3" />
        <label className="sr-only" htmlFor="trang_thai">Trạng thái</label>
        <select id="trang_thai" name="trang_thai" defaultValue={status} className="h-11 border border-ink/25 bg-white px-3">
          <option value="">Tất cả</option>
          <option value="da-dang">Đã đăng</option>
          <option value="nhap">Nháp</option>
        </select>
        <button className="btn">Lọc</button>
      </form>
      <PostTable rows={rows} />
    </>
  )
}
