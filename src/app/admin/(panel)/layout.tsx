import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Sidebar } from '@/components/admin/Sidebar'
import { requireAdmin } from '@/lib/auth/require-admin'

// Admin is per-request (session check), so navigations may block.
export const instant = false

export const metadata: Metadata = { title: { default: 'Quản trị', template: '%s · Quản trị' }, robots: { index: false, follow: false } }

export default function PanelLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <Suspense fallback={<p className="p-6">Đang tải…</p>}>
      <Shell>{children}</Shell>
    </Suspense>
  )
}

async function Shell({ children }: { children: React.ReactNode }) {
  const { email } = await requireAdmin()
  return (
    <div className="flex min-h-dvh flex-col bg-[#f4f4f2] md:flex-row">
      <Sidebar email={email} />
      <main className="min-w-0 flex-1 p-5 md:p-8">{children}</main>
    </div>
  )
}
