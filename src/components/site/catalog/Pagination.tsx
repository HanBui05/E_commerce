import Link from 'next/link'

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
    <nav aria-label="Phân trang" className="mt-12 flex flex-wrap items-center gap-2">
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <Link
          key={n}
          href={pageHref(basePath, params, n)}
          aria-current={n === page ? 'page' : undefined}
          className={`flex h-11 min-w-11 items-center justify-center border px-3 text-sm ${n === page ? 'border-ink bg-ink text-stone' : 'border-ink/20'}`}
        >
          {n}
        </Link>
      ))}
    </nav>
  )
}
