import Link from 'next/link'
import { ProductTable } from '@/components/admin/ProductTable'
import { requireAdmin } from '@/lib/auth/require-admin'
import { productStats } from '@/lib/admin-stats'
import { normalizeSearch } from '@/lib/format'
import { getAdminProducts } from '@/lib/sanity/admin-queries'

// Admin is per-request (session check), so navigations may block.
export const instant = false

export const metadata = { title: 'Sản phẩm' }

export default async function AdminProductsPage({ searchParams }: PageProps<'/admin'>) {
  await requireAdmin()
  const sp = await searchParams
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''
  const q = one(sp.q)
  const status = one(sp.trang_thai)
  const all = await getAdminProducts()
  const stats = productStats(all)
  const words = normalizeSearch(q).split(' ').filter(Boolean)
  const rows = all.filter((p) => {
    if (status === 'hien' && !p.visible) return false
    if (status === 'an' && p.visible) return false
    if (status === 'thieu-link' && p.shopeeUrl && p.tiktokUrl) return false
    const hay = normalizeSearch(`${p.name} ${p.sku ?? ''}`)
    return words.every((w) => hay.includes(w))
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink">Sản phẩm</h1>
          <p className="mt-0.5 text-sm text-ink-2">Quản lý danh sách sản phẩm hiển thị trên website.</p>
        </div>
        <Link href="/admin/san-pham/moi" className="btn btn-primary h-11 px-4 text-sm">
          + Thêm sản phẩm
        </Link>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Tổng sản phẩm', n: stats.total, tone: 'text-ink' },
          { label: 'Đang hiển thị', n: stats.visible, tone: 'text-success' },
          { label: 'Đang ẩn', n: stats.hidden, tone: 'text-ink-2' },
          { label: 'Thiếu link sàn', n: stats.missingLinks, tone: stats.missingLinks > 0 ? 'text-accent' : 'text-ink-2' },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-border bg-white p-4">
            <dt className="text-xs font-medium text-ink-3">{item.label}</dt>
            <dd className={`mt-1.5 font-display text-2xl font-semibold tabular-nums ${item.tone}`}>{item.n}</dd>
          </div>
        ))}
      </dl>

      <form method="get" className="flex flex-wrap gap-2.5 rounded-xl border border-border bg-white p-3.5">
        <label className="sr-only" htmlFor="q">Tìm sản phẩm</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Tìm theo tên hoặc mã sản phẩm..."
          className="h-10 min-w-56 flex-1 rounded-lg border border-border-strong bg-surface/50 px-3.5 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:bg-white focus:outline-none"
        />
        <label className="sr-only" htmlFor="trang_thai">Trạng thái</label>
        <select
          id="trang_thai"
          name="trang_thai"
          defaultValue={status}
          className="h-10 rounded-lg border border-border-strong bg-white px-3 text-sm font-medium text-ink focus:border-ink focus:outline-none"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="hien">Đang hiển thị</option>
          <option value="an">Đang ẩn</option>
          <option value="thieu-link">Thiếu link sàn</option>
        </select>
        <button type="submit" className="btn btn-secondary h-10 min-h-10 px-4 text-sm">
          Lọc
        </button>
      </form>

      <ProductTable rows={rows} />
    </div>
  )
}
