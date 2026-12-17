'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { imageUrl } from '@/lib/image'
import type { Category, SiteSettings } from '@/lib/sanity/types'
import { ArrowUpRightIcon, CloseIcon, MenuIcon, PhoneIcon, SearchIcon, ShopeeMark, TikTokMark } from './Icons'

type Props = { settings: SiteSettings; categories: Category[] }

const QUICK_KEYWORDS = ['Thắt lưng', 'Ví da', 'Khóa tự động', 'Khóa kim']

export function Header({ settings, categories }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const [scrolled, setScrolled] = useState(false)
  const [menuAtPath, setMenuAtPath] = useState<string | null>(null)
  const [searchAtPath, setSearchAtPath] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)

  const menuOpen = menuAtPath === pathname
  const searchOpen = searchAtPath === pathname
  const setMenuOpen = (open: boolean) => setMenuAtPath(open ? pathname : null)
  const setSearchOpen = (open: boolean) => setSearchAtPath(open ? pathname : null)

  const links = [
    { href: '/san-pham', label: 'Tất cả' },
    ...categories.map((c) => ({ href: `/danh-muc/${c.slug}`, label: c.name })),
    { href: '/blog', label: 'Kiến thức' },
    { href: '/gioi-thieu', label: 'Giới thiệu' },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  useEffect(() => {
    if (!menuOpen && !searchOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuAtPath(null)
        setSearchAtPath(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen, searchOpen])

  useEffect(() => {
    if (!menuOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [menuOpen])

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()
    setSearchOpen(false)
    setMenuOpen(false)
    router.push(trimmed ? `/tim-kiem?q=${encodeURIComponent(trimmed)}` : '/tim-kiem')
  }

  const tel = settings.hotline?.replace(/[^\d+]/g, '')
  const hasTopBar = Boolean(settings.shopeeShopUrl || settings.tiktokShopUrl || settings.hotline)

  return (
    <>
      {hasTopBar && (
        <div className="bg-ink text-white/85">
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 py-2 text-xs sm:px-6 lg:px-8">
            <p className="truncate font-normal text-white/80">
              Gian hàng chính hãng trên Shopee &amp; TikTok Shop · Hộp quà chỉnh chu, tư vấn chọn size chuẩn
            </p>
            <div className="hidden shrink-0 items-center gap-5 sm:flex">
              {settings.shopeeShopUrl && (
                <a
                  href={settings.shopeeShopUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-white/85 transition-colors hover:text-white"
                >
                  <ShopeeMark size={13} />
                  <span>Shopee</span>
                </a>
              )}
              {settings.tiktokShopUrl && (
                <a
                  href={settings.tiktokShopUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-white/85 transition-colors hover:text-white"
                >
                  <TikTokMark size={13} />
                  <span>TikTok Shop</span>
                </a>
              )}
              {settings.hotline && (
                <a
                  href={tel ? `tel:${tel}` : undefined}
                  className="inline-flex items-center gap-1.5 font-medium text-white transition-colors hover:text-white/85"
                >
                  <PhoneIcon size={13} />
                  <span>{settings.hotline}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      <header
        className={`sticky top-0 z-30 border-b transition-all duration-200 ${
          scrolled
            ? 'border-border bg-canvas/95 shadow-[0_4px_20px_-12px_rgb(31_24_19/0.18)] backdrop-blur-md'
            : 'border-border/80 bg-canvas/95 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            {settings.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl(settings.logo, { width: 240 })}
                alt={settings.shopName}
                className="h-8 w-auto object-contain lg:h-9"
              />
            ) : (
              <span className="font-display text-xl font-bold tracking-[-0.02em] text-ink transition-opacity group-hover:opacity-80 lg:text-[1.45rem]">
                {settings.shopName}
              </span>
            )}
          </Link>

          <nav aria-label="Menu chính" className="hidden items-center gap-8 lg:flex">
            {links.map((l) => {
              const active = pathname === l.href || (l.href !== '/' && l.href !== '/san-pham' && pathname.startsWith(`${l.href}/`))
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  data-active={active ? 'true' : undefined}
                  className={`nav-link-line py-1.5 text-[1.0625rem] font-semibold transition-colors ${
                    active ? 'text-accent' : 'text-ink-2 hover:text-accent'
                  }`}
                >
                  {l.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label={searchOpen ? 'Đóng tìm kiếm' : 'Tìm kiếm sản phẩm'}
              aria-expanded={searchOpen}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-ink transition-colors hover:bg-surface"
            >
              {searchOpen ? <CloseIcon size={20} /> : <SearchIcon size={20} />}
            </button>

            {settings.shopeeShopUrl && (
              <a
                href={settings.shopeeShopUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden h-10 items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3.5 text-xs font-semibold text-ink transition-all hover:border-ink hover:bg-surface lg:inline-flex"
              >
                <ShopeeMark size={14} className="text-shopee" />
                <span>Gian hàng</span>
                <ArrowUpRightIcon size={13} className="text-ink-2" />
              </a>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Mở menu điều hướng"
              aria-expanded={menuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-ink transition-colors hover:bg-surface lg:hidden"
            >
              <MenuIcon size={22} />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="animate-fade-in border-t border-border bg-white">
            <div className="mx-auto max-w-[1320px] px-4 py-5 sm:px-6 lg:px-8">
              <form onSubmit={submitSearch} role="search" className="mx-auto flex max-w-2xl items-center gap-2">
                <div className="relative flex-1">
                  <SearchIcon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
                  <label htmlFor="header-search" className="sr-only">Tìm kiếm sản phẩm</label>
                  <input
                    ref={searchInputRef}
                    id="header-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Tìm tên sản phẩm hoặc mã SP (VD: TL004, ví da ngang)..."
                    className="h-12 w-full rounded-lg border border-border-strong bg-surface pl-10 pr-4 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:bg-white focus:outline-none"
                  />
                </div>
                <button type="submit" className="btn btn-primary h-12 shrink-0 px-5">
                  Tìm
                </button>
              </form>
              <div className="mx-auto mt-3 flex max-w-2xl flex-wrap items-center gap-2 text-xs">
                <span className="text-ink-3">Gợi ý:</span>
                {QUICK_KEYWORDS.map((kw) => (
                  <Link
                    key={kw}
                    href={`/tim-kiem?q=${encodeURIComponent(kw)}`}
                    onClick={() => setSearchOpen(false)}
                    className="rounded-md bg-surface px-2.5 py-1 font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                  >
                    {kw}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu điều hướng">
          <div
            className="animate-fade-in fixed inset-0 bg-ink/45 backdrop-blur-[2px]"
            onClick={() => setMenuOpen(false)}
          />
          <div className="animate-slide-right fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <span className="font-display text-base font-semibold tracking-[-0.01em]">{settings.shopName}</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Đóng menu"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-ink hover:bg-surface"
              >
                <CloseIcon size={20} />
              </button>
            </div>

            <div className="border-b border-border p-4">
              <form onSubmit={submitSearch} role="search" className="relative">
                <SearchIcon size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm sản phẩm, mã SP..."
                  aria-label="Tìm kiếm sản phẩm"
                  className="h-11 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm focus:border-ink focus:bg-white focus:outline-none"
                />
              </form>
            </div>

            <nav aria-label="Menu di động" className="flex-1 overflow-y-auto px-3 py-3">
              <ul className="flex flex-col gap-0.5">
                {links.map((l) => {
                  const active = pathname === l.href || (l.href !== '/' && l.href !== '/san-pham' && pathname.startsWith(`${l.href}/`))
                  return (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        onClick={() => setMenuOpen(false)}
                        className={`flex min-h-12 items-center justify-between rounded-lg px-3.5 text-[0.95rem] font-medium transition-colors ${
                          active ? 'bg-surface font-semibold text-ink' : 'text-ink-2 hover:bg-surface hover:text-ink'
                        }`}
                      >
                        <span>{l.label}</span>
                        {active && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>

            <div className="border-t border-border bg-surface p-4">
              <p className="mb-2.5 text-xs font-medium text-ink-3">Kênh bán chính hãng</p>
              <div className="grid grid-cols-2 gap-2">
                {settings.shopeeShopUrl && (
                  <a
                    href={settings.shopeeShopUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 items-center justify-center gap-1.5 rounded-lg bg-shopee text-xs font-semibold text-white"
                  >
                    <ShopeeMark size={14} />
                    <span>Shopee</span>
                  </a>
                )}
                {settings.tiktokShopUrl && (
                  <a
                    href={settings.tiktokShopUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 items-center justify-center gap-1.5 rounded-lg bg-ink text-xs font-semibold text-white"
                  >
                    <TikTokMark size={14} />
                    <span>TikTok</span>
                  </a>
                )}
              </div>
              {settings.hotline && (
                <a
                  href={tel ? `tel:${tel}` : undefined}
                  className="mt-2.5 flex h-11 items-center justify-center gap-2 rounded-lg border border-border-strong bg-white text-xs font-semibold text-ink"
                >
                  <PhoneIcon size={14} />
                  <span>Hotline: {settings.hotline}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
