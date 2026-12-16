import Link from 'next/link'
import { ChevronLeftIcon, ChevronRightIcon } from '../Icons'

type Props = { page: number; totalPages: number; basePath: string; params: Record<string, string | undefined> }

export function pageHref(basePath: string, params: Record<string, string | undefined>, page: number) {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v) q.set(k, v)
  if (page > 1) q.set('trang', String(page))
  else q.delete('trang')
  const s = q.toString()
  return s ? `${basePath}?${s}` : basePath
}

export function Pagination({ page, totalPages, basePath, params }: Props) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label="Phân trang" className="mt-12 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link
          href={pageHref(basePath, params, page - 1)}
          aria-label="Trang trước"
          className="flex h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-white px-3 text-sm font-medium text-ink transition-colors hover:border-ink"
        >
          <ChevronLeftIcon size={16} />
        </Link>
      ) : (
        <span aria-hidden="true" className="flex h-11 min-w-11 items-center justify-center rounded-lg border border-border/60 text-ink-3/40">
          <ChevronLeftIcon size={16} />
        </span>
      )}

      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <Link
          key={n}
          href={pageHref(basePath, params, n)}
          aria-current={n === page ? 'page' : undefined}
          className={`flex h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-sm font-semibold tabular-nums transition-colors ${
            n === page
              ? 'border-ink bg-ink text-white'
              : 'border-border bg-white text-ink-2 hover:border-ink/50 hover:text-ink'
          }`}
        >
          {n}
        </Link>
      ))}

      {page < totalPages ? (
        <Link
          href={pageHref(basePath, params, page + 1)}
          aria-label="Trang sau"
          className="flex h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-white px-3 text-sm font-medium text-ink transition-colors hover:border-ink"
        >
          <ChevronRightIcon size={16} />
        </Link>
      ) : (
        <span aria-hidden="true" className="flex h-11 min-w-11 items-center justify-center rounded-lg border border-border/60 text-ink-3/40">
          <ChevronRightIcon size={16} />
        </span>
      )}
    </nav>
  )
}
