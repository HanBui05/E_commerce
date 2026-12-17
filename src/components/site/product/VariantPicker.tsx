'use client'
import type { Color } from '@/lib/sanity/types'
import { useVariant } from './VariantContext'

export function VariantPicker({ colors = [], sizes = [] }: { colors?: Color[]; sizes?: string[] }) {
  const { color: chosen, pickColor: setColor, size, pickSize: setSize, isAvailable } = useVariant()
  const color = chosen?.name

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
              // Only when there are no sizes: otherwise a color is sold out per size, shown on the size buttons.
              const soldOut = sizes.length === 0 && !isAvailable(c.name, undefined)
              return (
                <label
                  key={c.hex + c.name}
                  className={`flex h-11 items-center gap-2.5 rounded-lg border px-3.5 text-sm font-medium transition-all ${
                    soldOut
                      ? 'cursor-not-allowed border-dashed border-border bg-surface text-ink-3'
                      : selected
                        ? 'cursor-pointer border-ink bg-white text-ink shadow-2xs ring-1 ring-ink'
                        : 'cursor-pointer border-border-strong bg-white text-ink-2 hover:border-ink/50 hover:text-ink'
                  }`}
                >
                  <input
                    type="radio"
                    name="color"
                    value={c.name}
                    checked={selected}
                    disabled={soldOut}
                    onChange={() => setColor(c.name)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 rounded-full ring-1 ring-inset ring-black/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span className={soldOut ? 'line-through' : undefined}>{c.name}</span>
                  {soldOut && <span className="text-[11px] font-normal">Hết hàng</span>}
                </label>
              )
            })}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset>
          <legend className="mb-2.5 flex items-center gap-2 text-sm font-medium text-ink-2">
            <span>{sizes.every((s) => /\d\s*cm$/i.test(s)) ? 'Chiều dài' : 'Kiểu dáng'}</span>
            {size && <span className="text-ink">· {size}</span>}
          </legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => {
              const selected = size === s
              const soldOut = !isAvailable(color, s)
              return (
                <label
                  key={s}
                  className={`flex h-11 min-w-[4.5rem] items-center justify-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium tabular-nums transition-all ${
                    soldOut
                      ? 'cursor-not-allowed border-dashed border-border bg-surface text-ink-3'
                      : selected
                        ? 'cursor-pointer border-ink bg-ink text-white shadow-2xs'
                        : 'cursor-pointer border-border-strong bg-white text-ink hover:border-ink'
                  }`}
                >
                  <input
                    type="radio"
                    name="size"
                    value={s}
                    checked={selected}
                    disabled={soldOut}
                    onChange={() => setSize(s)}
                    className="sr-only"
                  />
                  <span className={soldOut ? 'line-through' : undefined}>{s}</span>
                  {soldOut && <span className="text-[11px] font-normal">Hết hàng</span>}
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
