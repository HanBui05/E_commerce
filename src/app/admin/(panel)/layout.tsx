import type { Metadata } from 'next'
import { Suspense } from 'react'
import { BackButton } from '@/components/BackButton'
import { Sidebar } from '@/components/admin/Sidebar'
import { requireAdmin } from '@/lib/auth/require-admin'

// Admin is per-request (session check), so navigations may block.
export const instant = false

export const metadata: Metadata = { title: { default: 'Quản trị', template: '%s · Quản trị' }, robots: { index: false, follow: false } }

export default function PanelLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <Suspense fallback={<div className="flex min-h-dvh items-center justify-center bg-surface text-sm text-ink-2">Đang tải…</div>}>
      <Shell>{children}</Shell>
    </Suspense>
  )
}

async function Shell({ children }: { children: React.ReactNode }) {
  const { email } = await requireAdmin()
  return (
    <div className="flex min-h-dvh flex-col bg-surface md:flex-row">
      <Sidebar email={email} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-5xl">
          <BackButton roots={['/admin']} className="mb-5" />
          {children}
        </div>
      </main>
    </div>
  )
}
