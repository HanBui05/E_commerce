import Link from 'next/link'
import type { Color } from '@/lib/sanity/types'
import { PRICE_RANGES, SORTS } from '@/lib/search-params'

type Props = { basePath: string; colors: Color[]; current: Record<string, string | undefined> }

// Plain GET form: works without JavaScript.
export function Filters({ basePath, colors, current }: Props) {
  const active = Boolean(current.gia || current.mau || current.sap_xep)
  return (
    <form method="get" action={basePath} className="mb-10 flex flex-wrap items-end gap-4 text-sm">
      <label className="flex flex-col gap-1">
        <span className="stamp text-ink-2">Giá</span>
        <select name="gia" defaultValue={current.gia ?? ''} className="h-11 border border-ink/30 bg-stone px-3">
          <option value="">Tất cả</option>
          {PRICE_RANGES.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </label>
      {colors.length > 0 && (
        <label className="flex flex-col gap-1">
          <span className="stamp text-ink-2">Màu</span>
          <select name="mau" defaultValue={current.mau ?? ''} className="h-11 border border-ink/30 bg-stone px-3">
            <option value="">Tất cả</option>
            {colors.map((c) => (
              <option key={c.hex} value={c.hex}>{c.name}</option>
            ))}
          </select>
        </label>
      )}
      <label className="flex flex-col gap-1">
        <span className="stamp text-ink-2">Sắp xếp</span>
        <select name="sap_xep" defaultValue={current.sap_xep ?? 'noi-bat'} className="h-11 border border-ink/30 bg-stone px-3">
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </label>
      <button type="submit" className="btn btn-dark">Lọc</button>
      {active && (
        <Link href={basePath} className="flex h-11 items-center underline underline-offset-4">Xóa bộ lọc</Link>
      )}
    </form>
  )
}
