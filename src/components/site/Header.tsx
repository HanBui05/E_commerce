import Link from 'next/link'
import type { Category } from '@/lib/sanity/types'

type Props = { shopName: string; categories: Category[] }

export function Header({ shopName, categories }: Props) {
  const links = [
    ...categories.map((c) => ({ href: `/danh-muc/${c.slug}`, label: c.name })),
    { href: '/blog', label: 'Blog' },
    { href: '/gioi-thieu', label: 'Giới thiệu' },
  ]
  return (
    <header className="sticky top-0 z-20 border-b border-ink/10 bg-stone">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-6 px-5 py-3 md:px-10">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight md:text-[1.7rem]">
          {shopName}
        </Link>
        <nav aria-label="Menu chính" className="hidden items-center gap-8 text-sm font-medium lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="decoration-oxblood decoration-2 underline-offset-[6px] hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <Link href="/tim-kiem" aria-label="Tìm kiếm" className="flex h-11 w-11 items-center justify-center">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="M15.5 15.5 21 21" />
            </svg>
          </Link>
          <details className="relative lg:hidden">
            <summary className="flex h-11 cursor-pointer list-none items-center px-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">Menu</summary>
            <nav aria-label="Menu" className="absolute right-0 top-12 flex w-64 flex-col border border-ink bg-stone py-2">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="px-5 py-3 text-base">
                  {l.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  )
}
