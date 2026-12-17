import { FreshOnVisit } from '@/components/admin/FreshOnVisit'
import { AboutForm } from '@/components/admin/AboutForm'
import { fromSanityImage } from '@/lib/admin-forms'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getAdminAbout } from '@/lib/sanity/admin-queries'

// Admin is per-request (session check), so navigations may block.
export const instant = false

export const metadata = { title: 'Trang giới thiệu' }

export default async function AboutAdminPage() {
  await requireAdmin()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- raw Sanity document
  const a = ((await getAdminAbout()) ?? {}) as Record<string, any>
  return (
    <>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink">Trang giới thiệu</h1>
        <p className="mt-0.5 text-sm text-ink-2">Nội dung câu chuyện thương hiệu và nguồn hàng hiển thị tại /gioi-thieu.</p>
      </div>
      <FreshOnVisit>
        <AboutForm initial={{ title: a.title ?? 'Về chúng tôi', content: a.content ?? [], image: fromSanityImage(a.image) }} />
      </FreshOnVisit>
    </>
  )
}
