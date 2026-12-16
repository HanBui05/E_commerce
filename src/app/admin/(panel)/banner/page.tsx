import { BannerManager } from '@/components/admin/BannerManager'
import { fromSanityImage } from '@/lib/admin-forms'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getAdminBanners } from '@/lib/sanity/admin-queries'

// Admin is per-request (session check), so navigations may block.
export const instant = false

export const metadata = { title: 'Banner' }

export default async function BannersPage() {
  await requireAdmin()
  const rows = await getAdminBanners()
  return (
    <>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink">Banner trang chủ</h1>
        <p className="mt-0.5 text-sm text-ink-2">Quản lý hình ảnh đầu trang cho máy tính và điện thoại.</p>
      </div>
      <BannerManager
        rows={rows.map((r) => ({ _id: r._id, _rev: r._rev, imageDesktop: fromSanityImage(r.imageDesktop), imageMobile: fromSanityImage(r.imageMobile), alt: r.alt ?? '', link: r.link ?? '', visible: r.visible }))}
      />
    </>
  )
}
