'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { Category, Color } from '@/lib/sanity/types'
import { PRICE_RANGES, SORTS } from '@/lib/search-params'
import { CheckIcon, CloseIcon, SlidersIcon } from '../Icons'

type Props = {
  basePath: string
  categories?: Category[]
  activeCategory?: string
  colors: Color[]
  current: Record<string, string | undefined>
  totalCount: number
}

function buildUrl(basePath: string, params: Record<string, string | undefined>) {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v && !(k === 'sap_xep' && v === 'noi-bat')) q.set(k, v)
  }
  const s = q.toString()
  return s ? `${basePath}?${s}` : basePath
}

export function Filters({ basePath, categories = [], activeCategory, colors, current, totalCount }: Props) {
  const router = useRouter()
  const hasFilters = Boolean(current.gia || current.mau)
  const activePrice = PRICE_RANGES.find((r) => r.value === current.gia)
  const activeColor = colors.find((c) => c.hex.toUpperCase() === current.mau?.toUpperCase())

  const updateParam = (key: string, value: string | undefined) => {
    const next = { ...current, [key]: value || undefined }
    router.push(buildUrl(basePath, next), { scroll: false })
  }

  return (
    <div className="mb-8 flex flex-col gap-4">
      {categories.length > 0 && (
        <nav aria-label="Chuyển danh mục" className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          <Link
            href="/san-pham"
            className={`inline-flex h-10 shrink-0 items-center rounded-lg border px-4 text-sm font-medium transition-colors ${
              !activeCategory
                ? 'border-ink bg-ink text-white'
                : 'border-border bg-white text-ink-2 hover:border-border-strong hover:text-ink'
            }`}
          >
            Tất cả
          </Link>
          {categories.map((c) => {
            const active = activeCategory === c.slug
            return (
              <Link
                key={c._id}
                href={`/danh-muc/${c.slug}`}
                className={`inline-flex h-10 shrink-0 items-center rounded-lg border px-4 text-sm font-medium transition-colors ${
                  active
                    ? 'border-ink bg-ink text-white'
                    : 'border-border bg-white text-ink-2 hover:border-border-strong hover:text-ink'
                }`}
              >
                {c.name}
              </Link>
            )
          })}
        </nav>
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-2">
            <SlidersIcon size={14} />
            <span>Lọc</span>
          </span>

          <label className="inline-flex items-center gap-2">
            <span className="sr-only">Khoảng giá</span>
            <select
              name="gia"
              value={current.gia ?? ''}
              onChange={(e) => updateParam('gia', e.target.value)}
              className="h-10 cursor-pointer rounded-lg border border-border-strong bg-white px-3 pr-8 text-sm font-medium text-ink transition-colors hover:border-ink/50 focus:border-ink focus:outline-none"
            >
              <option value="">Khoảng giá: Tất cả</option>
              {PRICE_RANGES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>

          {colors.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Lọc theo màu sắc">
              {colors.map((c) => {
                const selected = current.mau?.toUpperCase() === c.hex.toUpperCase()
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => updateParam('mau', selected ? undefined : c.hex)}
                    aria-pressed={selected}
                    title={`Màu ${c.name}`}
                    className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-all ${
                      selected
                        ? 'border-ink bg-white text-ink shadow-2xs ring-1 ring-ink'
                        : 'border-border bg-white text-ink-2 hover:border-border-strong hover:text-ink'
                    }`}
                  >
                    <span
                      className="flex h-4 w-4 items-center justify-center rounded-full ring-1 ring-inset ring-black/20"
                      style={{ backgroundColor: c.hex }}
                    >
                      {selected && <CheckIcon size={10} className="text-white drop-shadow-xs" />}
                    </span>
                    <span>{c.name}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-border pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
          <p className="text-xs font-medium text-ink-2 tabular-nums">{totalCount} sản phẩm</p>
          <label className="inline-flex items-center gap-2">
            <span className="text-xs text-ink-3">Sắp xếp</span>
            <select
              name="sap_xep"
              value={current.sap_xep ?? 'noi-bat'}
              onChange={(e) => updateParam('sap_xep', e.target.value)}
              className="h-10 cursor-pointer rounded-lg border border-border-strong bg-white px-3 text-sm font-medium text-ink transition-colors hover:border-ink/50 focus:border-ink focus:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-ink-3">Đang lọc:</span>
          {activePrice && (
            <button
              type="button"
              onClick={() => updateParam('gia', undefined)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-strong bg-white px-2.5 font-medium text-ink transition-colors hover:border-ink"
            >
              <span>{activePrice.label}</span>
              <CloseIcon size={13} className="text-ink-3" />
            </button>
          )}
          {activeColor && (
            <button
              type="button"
              onClick={() => updateParam('mau', undefined)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-strong bg-white px-2.5 font-medium text-ink transition-colors hover:border-ink"
            >
              <span className="h-3 w-3 rounded-full ring-1 ring-black/20" style={{ backgroundColor: activeColor.hex }} />
              <span>{activeColor.name}</span>
              <CloseIcon size={13} className="text-ink-3" />
            </button>
          )}
          <Link
            href={basePath}
            className="ml-1 font-semibold text-accent underline underline-offset-4 hover:text-accent-hover"
          >
            Xóa bộ lọc
          </Link>
        </div>
      )}
    </div>
  )
}
