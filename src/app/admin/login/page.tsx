import type { Metadata } from 'next'
import Link from 'next/link'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = { title: 'Đăng nhập quản trị', robots: { index: false, follow: false } }

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-[400px]">
        <div className="mb-6 text-center">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-ink font-display text-lg font-semibold text-white shadow-xs">
            Q
          </span>
          <h1 className="mt-4 font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
            Đăng nhập quản trị
          </h1>
          <p className="mt-1.5 text-sm text-ink-2">Quản lý sản phẩm, danh mục, banner và nội dung website.</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-6 shadow-[0_8px_30px_-18px_rgb(18_19_22/0.16)] sm:p-7">
          <LoginForm />
        </div>

        <p className="mt-6 text-center text-xs text-ink-3">
          <Link href="/" className="font-medium text-ink-2 transition-colors hover:text-ink hover:underline">
            ← Quay lại trang công khai
          </Link>
        </p>
      </div>
    </main>
  )
}
