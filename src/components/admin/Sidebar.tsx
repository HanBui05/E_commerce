'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logoutAction } from '@/app/admin/login/actions'
import { ArrowUpRightIcon } from '@/components/site/Icons'

const LINKS = [
  { href: '/admin', label: 'Sản phẩm', exact: true, prefix: '/admin/san-pham' },
  { href: '/admin/danh-muc', label: 'Danh mục' },
  { href: '/admin/banner', label: 'Banner' },
  { href: '/admin/blog', label: 'Blog' },
  { href: '/admin/thong-tin', label: 'Thông tin shop' },
  { href: '/admin/gioi-thieu', label: 'Trang giới thiệu' },
]

export function Sidebar({ email }: { email: string }) {
  const pathname = usePathname()

  return (
    <aside className="flex flex-col border-b border-border bg-white md:sticky md:top-0 md:h-dvh md:w-64 md:shrink-0 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink font-display text-sm font-semibold text-white">
            Q
          </span>
          <div>
            <p className="font-display text-sm font-semibold leading-none tracking-[-0.01em] text-ink">Quản trị</p>
            <p className="mt-1 text-xs text-ink-3">Catalog Manager</p>
          </div>
        </Link>
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/"
            target="_blank"
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-semibold text-ink-2 transition-colors hover:border-ink/40 hover:text-ink"
          >
            <span>Xem web</span>
            <ArrowUpRightIcon size={13} />
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex h-9 items-center rounded-lg border border-border px-2.5 text-xs font-semibold text-ink-2 hover:border-danger/40 hover:text-danger"
            >
              Thoát
            </button>
          </form>
        </div>
      </div>

      <nav aria-label="Menu quản trị" className="no-scrollbar flex gap-1 overflow-x-auto px-3 py-3 md:flex-1 md:flex-col md:overflow-y-auto">
        {LINKS.map((l) => {
          const active = l.exact
            ? pathname === l.href || (l.prefix ? pathname.startsWith(l.prefix) : false)
            : pathname === l.href || pathname.startsWith(`${l.href}/`)
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex min-h-10 shrink-0 items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors ${
                active
                  ? 'bg-ink text-white'
                  : 'text-ink-2 hover:bg-surface hover:text-ink'
              }`}
            >
              <span>{l.label}</span>
            </Link>
          )
        })}

        <Link
          href="/"
          target="_blank"
          className="mt-2 hidden min-h-10 items-center justify-between rounded-lg border border-border px-3 text-xs font-semibold text-ink-2 transition-colors hover:border-border-strong hover:bg-surface hover:text-ink md:flex"
        >
          <span>Xem trang công khai</span>
          <ArrowUpRightIcon size={14} />
        </Link>
      </nav>

      <div className="hidden border-t border-border p-4 md:block">
        <p className="truncate text-xs font-medium text-ink">{email}</p>
        <form action={logoutAction} className="mt-2">
          <button
            type="submit"
            className="min-h-9 text-xs font-medium text-ink-2 transition-colors hover:text-danger hover:underline"
          >
            Đăng xuất
          </button>
        </form>
      </div>
    </aside>
  )
}
