'use client'
import { useState } from 'react'
import { ChevronDownIcon, RulerIcon } from '../Icons'

export function SizeGuide({ rows }: { rows: { waist: string; length: string }[] }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface/70">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left text-sm font-semibold text-ink transition-colors hover:bg-surface"
      >
        <span className="inline-flex items-center gap-2">
          <RulerIcon size={16} className="text-accent" />
          <span>Bảng chọn size thắt lưng theo vòng eo</span>
        </span>
        <ChevronDownIcon
          size={16}
          className={`shrink-0 text-ink-2 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <div
        className={`grid transition-[grid-template-rows] duration-250 ease-out ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-border bg-white px-4 py-3.5">
            <table className="w-full text-left text-sm tabular-nums">
              <thead>
                <tr className="border-b border-border text-xs font-medium text-ink-2">
                  <th className="py-2">Vòng eo (ngang quần)</th>
                  <th className="py-2 text-right">Chiều dài dây đề xuất</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.waist} className="border-b border-border/60 last:border-b-0">
                    <td className="py-2.5 text-ink-2">{r.waist}</td>
                    <td className="py-2.5 text-right font-semibold text-ink">{r.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2.5 text-xs leading-relaxed text-ink-3">
              Mẹo chọn nhanh: Nếu vòng eo nằm giữa hai cỡ, hãy chọn cỡ lớn hơn để dễ điều chỉnh hoặc cắt ngắn đầu dây khi cần.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
