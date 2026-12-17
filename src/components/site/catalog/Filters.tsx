'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import type { facetCounts } from '@/lib/catalog-filter'
import type { Category } from '@/lib/sanity/types'
import { SORTS } from '@/lib/search-params'
import { CheckIcon, ChevronDownIcon, CloseIcon } from '../Icons'

type Facets = ReturnType<typeof facetCounts>
type Current = { mau?: string; gia?: string; size?: string; sap_xep?: string }
type Props = { basePath: string; categories?: Category[]; activeCategory?: string; facets: Facets; current: Current; totalCount: number }
type Panel = 'mau' | 'gia' | 'size'

function buildUrl(basePath: string, params: Current) {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v && !(k === 'sap_xep' && v === 'noi-bat')) q.set(k, v)
  const s = q.toString()
  return s ? `${basePath}?${s}` : basePath
}

const listOf = (v?: string) => (v ? v.split(',') : [])
const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

export function Filters({ basePath, categories = [], activeCategory, facets, current, totalCount }: Props) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [open, setOpen] = useState<Panel | null>(null)
  const bar = useRef<HTMLDivElement>(null)
  const colors = listOf(current.mau)
  const sizes = listOf(current.size)

  // Close the open panel on a click outside or Escape.
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !bar.current?.contains(e.target as Node) && setOpen(null)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (patch: Partial<Current>) => start(() => router.push(buildUrl(basePath, { ...current, ...patch }), { scroll: false }))
  const setList = (key: 'mau' | 'size', list: string[]) => go({ [key]: list.join(',') || undefined })

  const sizeTitle = facets.sizes.every((s) => /cm$/i.test(s.value)) ? 'Chiều dài' : facets.sizes.some((s) => /cm$/i.test(s.value)) ? 'Size / Kiểu' : 'Kiểu dáng'
  const activePrice = facets.prices.find((p) => p.value === current.gia)
  const chips = [
    ...colors.map((c) => {
      const f = facets.colors.find((x) => x.value === c)
      return { key: `mau-${c}`, label: f?.label ?? c, hex: f?.hex, remove: () => setList('mau', colors.filter((x) => x !== c)) }
    }),
    ...(current.gia ? [{ key: 'gia', label: activePrice?.label ?? 'Khoảng giá', hex: undefined, remove: () => go({ gia: undefined }) }] : []),
    ...sizes.map((s) => ({ key: `size-${s}`, label: s, hex: undefined, remove: () => setList('size', sizes.filter((x) => x !== s)) })),
  ]

  return (
    <div className="mb-8 flex flex-col gap-4">
      {categories.length > 0 && (
        <nav aria-label="Chuyển danh mục" className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {[{ _id: 'all', name: 'Tất cả', slug: '' }, ...categories].map((c) => {
            const active = c.slug ? activeCategory === c.slug : !activeCategory
            return (
              <Link
                key={c._id}
                href={c.slug ? `/danh-muc/${c.slug}` : '/san-pham'}
                className={`inline-flex h-10 shrink-0 items-center rounded-full px-5 text-sm font-medium transition-colors ${
                  active ? 'bg-ink text-white' : 'bg-surface text-ink-2 hover:bg-border/60 hover:text-ink'
                }`}
              >
                {c.name}
              </Link>
            )
          })}
        </nav>
      )}

      <div ref={bar} className="relative flex flex-wrap items-center gap-2 border-y border-border py-3">
        {facets.colors.length > 0 && (
          <Dropdown title="Màu sắc" count={colors.length} open={open === 'mau'} onToggle={() => setOpen(open === 'mau' ? null : 'mau')}>
            <div className="grid grid-cols-4 gap-x-2 gap-y-3">
              {facets.colors.map((c) => {
                const on = colors.includes(c.value)
                return (
                  <button
                    key={c.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setList('mau', toggle(colors, c.value))}
                    className="group flex flex-col items-center gap-1.5 rounded-lg py-1 text-xs text-ink-2 hover:text-ink"
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)] transition-all ${
                        on ? 'ring-2 ring-ink ring-offset-2' : 'group-hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    >
                      {on && <CheckIcon size={14} className={c.value === 'trang' || c.value === 'be' ? 'text-ink' : 'text-white'} />}
                    </span>
                    <span className={on ? 'font-semibold text-ink' : ''}>{c.label}</span>
                    <span className="-mt-1 text-[11px] text-ink-3 tabular-nums">{c.count}</span>
                  </button>
                )
              })}
            </div>
          </Dropdown>
        )}

        {facets.prices.length > 0 && (
          <Dropdown title="Khoảng giá" count={current.gia ? 1 : 0} open={open === 'gia'} onToggle={() => setOpen(open === 'gia' ? null : 'gia')}>
            <ul className="flex flex-col">
              {facets.prices.map((p) => {
                const on = current.gia === p.value
                return (
                  <li key={p.value}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        go({ gia: on ? undefined : p.value })
                        setOpen(null)
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                        on ? 'bg-ink text-white' : 'text-ink hover:bg-surface'
                      }`}
                    >
                      <span className="tabular-nums">{p.label}</span>
                      <span className={`text-xs tabular-nums ${on ? 'text-white/70' : 'text-ink-3'}`}>{p.count}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </Dropdown>
        )}

        {facets.sizes.length > 0 && (
          <Dropdown title={sizeTitle} count={sizes.length} open={open === 'size'} onToggle={() => setOpen(open === 'size' ? null : 'size')}>
            <div className="flex flex-wrap gap-2">
              {facets.sizes.map((s) => {
                const on = sizes.includes(s.value)
                return (
                  <button
                    key={s.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setList('size', toggle(sizes, s.value))}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium tabular-nums transition-colors ${
                      on ? 'border-ink bg-ink text-white' : 'border-border-strong bg-white text-ink hover:border-ink'
                    }`}
                  >
                    {s.label}
                    <span className={`text-[11px] font-normal ${on ? 'text-white/70' : 'text-ink-3'}`}>{s.count}</span>
                  </button>
                )
              })}
            </div>
            <p className="mt-3 text-xs text-ink-3">Chỉ tính những mẫu còn hàng ở {sizeTitle.toLowerCase()} đó.</p>
          </Dropdown>
        )}

        <div className="ml-auto flex items-center gap-3">
          <p className={`text-sm text-ink-2 tabular-nums transition-opacity ${pending ? 'opacity-40' : ''}`} aria-live="polite">
            <span className="font-semibold text-ink">{totalCount}</span> sản phẩm
          </p>
          <label className="relative inline-flex items-center">
            <span className="sr-only">Sắp xếp</span>
            <select
              name="sap_xep"
              value={current.sap_xep ?? 'noi-bat'}
              onChange={(e) => go({ sap_xep: e.target.value })}
              className="h-10 cursor-pointer appearance-none rounded-full border border-border-strong bg-white pl-4 pr-9 text-sm font-medium text-ink transition-colors hover:border-ink focus:border-ink focus:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDownIcon size={14} className="pointer-events-none absolute right-3.5 text-ink-3" />
          </label>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={c.remove}
              aria-label={`Bỏ lọc ${c.label}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface pl-3 pr-2 text-xs font-medium text-ink transition-colors hover:bg-border/60"
            >
              {c.hex && <span className="h-3 w-3 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.15)]" style={{ backgroundColor: c.hex }} />}
              <span>{c.label}</span>
              <CloseIcon size={12} className="text-ink-3" />
            </button>
          ))}
          <Link href={buildUrl(basePath, { sap_xep: current.sap_xep })} scroll={false} className="ml-1 text-xs font-semibold text-accent underline underline-offset-4 hover:text-accent-hover">
            Xóa tất cả
          </Link>
        </div>
      )}
    </div>
  )
}

function Dropdown({ title, count, open, onToggle, children }: { title: string; count: number; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    // Not relative on phones: the panel then spans the whole bar instead of overflowing the screen.
    <div className="sm:relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
          open || count ? 'border-ink bg-white text-ink' : 'border-border-strong bg-white text-ink-2 hover:border-ink hover:text-ink'
        }`}
      >
        {title}
        {count > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[11px] font-semibold text-white tabular-nums">{count}</span>}
        <ChevronDownIcon size={14} className={`text-ink-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 rounded-xl border border-border bg-white p-4 shadow-[0_12px_32px_-12px_rgba(31,24,19,0.25)] sm:right-auto sm:w-80">
          {children}
        </div>
      )}
    </div>
  )
}
