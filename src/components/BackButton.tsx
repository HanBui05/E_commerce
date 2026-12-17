'use client'
import { usePathname, useRouter } from 'next/navigation'

// Folders that have no page of their own.
const NO_INDEX: Record<string, string> = { '/admin/san-pham': '/admin', '/danh-muc': '/san-pham' }

/** "/san-pham/abc" -> "/san-pham"; used when there is no earlier page in this tab to go back to. */
export function parentPath(path: string) {
  const up = path.replace(/\/[^/]+\/?$/, '') || '/'
  return NO_INDEX[up] ?? up
}

/** "← Quay lại": previous page when the visitor came from this site, otherwise the parent page. Hidden on root pages. */
export function BackButton({ roots, className = '' }: { roots: string[]; className?: string }) {
  const pathname = usePathname()
  const router = useRouter()
  if (roots.includes(pathname)) return null
  const back = () => {
    // Navigation API sees in-app page changes; document.referrer only knows how the tab first arrived.
    const nav = (window as unknown as { navigation?: { currentEntry?: { index: number }; entries(): { url: string | null }[] } }).navigation
    const prev = nav?.currentEntry ? nav.entries()[nav.currentEntry.index - 1] : undefined
    const cameFromHere = nav
      ? !!prev?.url?.startsWith(location.origin)
      : document.referrer.startsWith(location.origin) && history.length > 1
    if (cameFromHere) router.back()
    else router.push(parentPath(pathname))
  }
  return (
    <button
      type="button"
      onClick={back}
      className={`group inline-flex h-10 items-center gap-2 rounded-full border border-border bg-white/80 pl-2 pr-4 text-sm font-medium text-ink-2 transition-colors hover:border-accent hover:text-accent ${className}`}
    >
      <span aria-hidden className="flex h-7 w-7 items-center justify-center rounded-full bg-surface text-base transition-transform group-hover:-translate-x-0.5">←</span>
      Quay lại
    </button>
  )
}
