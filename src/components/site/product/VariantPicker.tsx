'use client'
import { useState } from 'react'
import type { Color } from '@/lib/sanity/types'

export function VariantPicker({ colors = [], sizes = [] }: { colors?: Color[]; sizes?: string[] }) {
  const [color, setColor] = useState(colors[0]?.name)
  const [size, setSize] = useState<string>()
  if (colors.length === 0 && sizes.length === 0) return null
  return (
    <div className="flex flex-col gap-6">
      {colors.length > 0 && (
        <fieldset>
          <legend className="stamp mb-3 text-ink-2">
            Màu <span className="ml-2 normal-case tracking-normal text-ink">{color}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <label key={c.hex + c.name} className={`flex h-11 cursor-pointer items-center gap-2 border-[1.5px] px-3 text-sm ${color === c.name ? 'border-ink' : 'border-ink/20 hover:border-ink/50'}`}>
                <input type="radio" name="color" value={c.name} checked={color === c.name} onChange={() => setColor(c.name)} className="sr-only" />
                <span aria-hidden="true" className="h-4 w-4 border border-ink/30" style={{ background: c.hex }} />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {sizes.length > 0 && (
        <fieldset>
          <legend className="stamp mb-3 text-ink-2">
            Chiều dài {size && <span className="ml-2 normal-case tracking-normal text-ink">{size}</span>}
          </legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <label key={s} className={`flex h-11 min-w-16 cursor-pointer items-center justify-center border-[1.5px] px-3 text-sm ${size === s ? 'border-ink bg-ink text-stone' : 'border-ink/20 hover:border-ink/50'}`}>
                <input type="radio" name="size" value={s} checked={size === s} onChange={() => setSize(s)} className="sr-only" />
                {s}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <p className="text-xs text-ink-2">Màu và size chọn lại khi đặt hàng trên sàn.</p>
    </div>
  )
}
