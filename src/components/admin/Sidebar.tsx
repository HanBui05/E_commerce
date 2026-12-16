import Link from 'next/link'
import { logoutAction } from '@/app/admin/login/actions'

const LINKS = [
  { href: '/admin', label: 'Sản phẩm' },
  { href: '/admin/danh-muc', label: 'Danh mục' },
  { href: '/admin/banner', label: 'Banner' },
  { href: '/admin/blog', label: 'Blog' },
  { href: '/admin/thong-tin', label: 'Thông tin shop' },
  { href: '/admin/gioi-thieu', label: 'Trang giới thiệu' },
]

export function Sidebar({ email }: { email: string }) {
  return (
    <aside className="flex flex-col gap-6 border-b border-ink/15 bg-white p-5 md:min-h-dvh md:w-60 md:border-b-0 md:border-r">
      <p className="font-display text-2xl">Quản trị</p>
      <nav aria-label="Menu quản trị" className="flex flex-wrap gap-x-4 gap-y-1 md:flex-col">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="flex min-h-11 items-center text-sm font-medium hover:underline">
            {l.label}
          </Link>
        ))}
        <Link href="/" target="_blank" className="flex min-h-11 items-center text-sm text-ink-2 hover:underline">
          Xem web ↗
        </Link>
      </nav>
      <div className="mt-auto flex flex-col gap-2 text-xs text-ink-2">
        <span>{email}</span>
        <form action={logoutAction}>
          <button type="submit" className="min-h-11 underline underline-offset-4">Đăng xuất</button>
        </form>
      </div>
    </aside>
  )
}
