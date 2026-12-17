'use client'
import { imageUrl } from '@/lib/image'

type Point = { x: number; y: number }
type Props = { assetRef: string; value?: Point; onChange: (p: Point) => void }

const clamp = (n: number) => Math.min(1, Math.max(0, Math.round(n * 1000) / 1000))

export function HotspotPicker({ assetRef, value = { x: 0.5, y: 0.5 }, onChange }: Props) {
  const img = { asset: { _ref: assetRef } }
  const nudge = (dx: number, dy: number) => onChange({ x: clamp(value.x + dx), y: clamp(value.y + dy) })
  return (
    <div className="flex flex-wrap gap-4 rounded-lg border border-border bg-white p-3.5">
      <div>
        <p className="mb-1.5 text-xs text-ink-2">Web sẽ cắt bớt mép ảnh cho vừa khung. Bấm vào phần quan trọng nhất (ví dụ mặt khóa) để phần đó luôn được giữ lại.</p>
        <button
          type="button"
          aria-label={`Điểm trọng tâm: ngang ${Math.round(value.x * 100)}%, dọc ${Math.round(value.y * 100)}%`}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            onChange({ x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) })
          }}
          onKeyDown={(e) => {
            const step = 0.05
            const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
            if (moves[e.key]) {
              e.preventDefault()
              nudge(...moves[e.key])
            }
          }}
          className="relative block cursor-crosshair overflow-hidden rounded-lg"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl(img, { width: 480 })} alt="" className="block max-h-80 w-auto" />
          <span
            aria-hidden="true"
            className="absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_#8f4722]"
            style={{ left: `${value.x * 100}%`, top: `${value.y * 100}%` }}
          />
        </button>
      </div>
      <div>
        <p className="mb-1.5 text-xs text-ink-2">Ảnh sẽ hiện trên web như thế này</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl({ ...img, hotspot: value }, { width: 200, aspect: 4 / 5 })} alt="" width={160} height={200} className="block w-40 rounded-lg ring-1 ring-black/10" />
      </div>
    </div>
  )
}
