'use client'
import { useState } from 'react'
import type { Color } from '@/lib/sanity/types'

export function VariantPicker({ colors = [], sizes = [] }: { colors?: Color[]; sizes?: string[] }) {
  const [color, setColor] = useState(colors[0]?.name)
  const [size, setSize] = useState<string>(sizes[0])

  if (colors.length === 0 && sizes.length === 0) return null

  return (
    <div className="flex flex-col gap-5">
      {colors.length > 0 && (
        <fieldset>
          <legend className="mb-2.5 flex items-center gap-2 text-sm font-medium text-ink-2">
            <span>Màu sắc</span>
            {color && <span className="text-ink">· {color}</span>}
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => {
              const selected = color === c.name
              return (
                <label
                  key={c.hex + c.name}
                  className={`flex h-11 cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 text-sm font-medium transition-all ${
                    selected
                      ? 'border-ink bg-white text-ink shadow-2xs ring-1 ring-ink'
                      : 'border-border-strong bg-white text-ink-2 hover:border-ink/50 hover:text-ink'
                  }`}
                >
                  <input
                    type="radio"
                    name="color"
                    value={c.name}
                    checked={selected}
                    onChange={() => setColor(c.name)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 rounded-full ring-1 ring-inset ring-black/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </label>
              )
            })}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset>
          <legend className="mb-2.5 flex items-center gap-2 text-sm font-medium text-ink-2">
            <span>Chiều dài</span>
            {size && <span className="text-ink">· {size}</span>}
          </legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => {
              const selected = size === s
              return (
                <label
                  key={s}
                  className={`flex h-11 min-w-[4.5rem] cursor-pointer items-center justify-center rounded-lg border px-3.5 text-sm font-medium tabular-nums transition-all ${
                    selected
                      ? 'border-ink bg-ink text-white shadow-2xs'
                      : 'border-border-strong bg-white text-ink hover:border-ink'
                  }`}
                >
                  <input
                    type="radio"
                    name="size"
                    value={s}
                    checked={selected}
                    onChange={() => setSize(s)}
                    className="sr-only"
                  />
                  <span>{s}</span>
                </label>
              )
            })}
          </div>
        </fieldset>
      )}

      <p className="text-xs text-ink-3">Màu sắc và kích cỡ sẽ được chọn lại khi bạn đặt hàng trên Shopee hoặc TikTok Shop.</p>
    </div>
  )
}
