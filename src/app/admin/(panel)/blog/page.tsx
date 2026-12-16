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
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink">Bài viết Blog</h1>
          <p className="mt-0.5 text-sm text-ink-2">Chia sẻ kiến thức chọn đồ da, hướng dẫn size và chăm sóc sản phẩm.</p>
        </div>
        <Link href="/admin/blog/moi" className="btn btn-primary h-11 px-4 text-sm">
          + Viết bài mới
        </Link>
      </div>

      <form className="flex flex-wrap gap-2.5 rounded-xl border border-border bg-white p-3.5" role="search">
        <label className="sr-only" htmlFor="q">Tìm bài viết</label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          placeholder="Tìm theo tiêu đề bài viết..."
          className="h-10 min-w-56 flex-1 rounded-lg border border-border-strong bg-surface/50 px-3.5 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:bg-white focus:outline-none"
        />
        <label className="sr-only" htmlFor="trang_thai">Trạng thái</label>
        <select
          id="trang_thai"
          name="trang_thai"
          defaultValue={status}
          className="h-10 rounded-lg border border-border-strong bg-white px-3 text-sm font-medium text-ink focus:border-ink focus:outline-none"
        >
          <option value="">Tất cả</option>
          <option value="da-dang">Đã đăng</option>
          <option value="nhap">Nháp</option>
        </select>
        <button className="btn btn-secondary h-10 min-h-10 px-4 text-sm">Lọc</button>
      </form>

      <PostTable rows={rows} />
    </div>
  )
}
