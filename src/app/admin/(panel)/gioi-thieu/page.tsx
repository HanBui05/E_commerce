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
      <h1 className="mb-6 text-2xl font-semibold">Trang giới thiệu</h1>
      <AboutForm initial={{ title: a.title ?? 'Về chúng tôi', content: a.content ?? [], image: fromSanityImage(a.image) }} />
    </>
  )
}
