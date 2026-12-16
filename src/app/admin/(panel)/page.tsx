import Link from 'next/link'
import { ProductTable } from '@/components/admin/ProductTable'
import { productStats } from '@/lib/admin-stats'
import { normalizeSearch } from '@/lib/format'
import { getAdminProducts } from '@/lib/sanity/admin-queries'

// Admin is per-request (session check), so navigations may block.
export const instant = false

export const metadata = { title: 'Sản phẩm' }

export default async function AdminProductsPage({ searchParams }: PageProps<'/admin'>) {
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
        <h1 className="text-2xl font-semibold">Sản phẩm</h1>
        <Link href="/admin/san-pham/moi" className="btn btn-dark">+ Thêm sản phẩm</Link>
      </div>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['Tổng', stats.total],
          ['Đang hiển thị', stats.visible],
          ['Đang ẩn', stats.hidden],
          ['Thiếu link sàn', stats.missingLinks],
        ].map(([label, n]) => (
          <div key={label} className="bg-white p-4">
            <dt className="text-xs text-ink-2">{label}</dt>
            <dd className="text-2xl font-semibold">{n}</dd>
          </div>
        ))}
      </dl>
      <form method="get" className="flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="q">Tìm sản phẩm</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Tìm theo tên hoặc mã" className="h-11 min-w-60 flex-1 border border-ink/20 bg-white px-3" />
        <label className="sr-only" htmlFor="trang_thai">Trạng thái</label>
        <select id="trang_thai" name="trang_thai" defaultValue={status} className="h-11 border border-ink/20 bg-white px-3">
          <option value="">Tất cả</option>
          <option value="hien">Đang hiển thị</option>
          <option value="an">Đang ẩn</option>
          <option value="thieu-link">Thiếu link sàn</option>
        </select>
        <button type="submit" className="btn btn-ghost">Lọc</button>
      </form>
      <ProductTable rows={rows} />
    </div>
  )
}
