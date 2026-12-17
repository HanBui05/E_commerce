'use client'
import { useState } from 'react'
import { imageUrl } from '@/lib/image'
import type { Color } from '@/lib/sanity/types'
import { syncVariants, variantSku, type Variant } from '@/lib/variants'
import { HelpTip, formatPriceInput, inputCls, parsePriceInput } from './fields'

// Common leather tones, so most colors are one click instead of a raw color picker.
const PRESET_COLORS: Color[] = [
  { name: 'Đen', hex: '#1b1a19' },
  { name: 'Nâu sẫm', hex: '#3e2a1e' },
  { name: 'Nâu', hex: '#6b4426' },
  { name: 'Nâu bò', hex: '#a0683a' },
  { name: 'Nâu đỏ', hex: '#6e2a22' },
  { name: 'Xanh navy', hex: '#1f2a44' },
  { name: 'Xám', hex: '#6b6b6b' },
  { name: 'Be', hex: '#d9c3a0' },
]
const PRESET_SIZES = ['100 cm', '105 cm', '110 cm', '115 cm', '120 cm', '125 cm', 'Ví ngang', 'Ví đứng', 'Có hộp quà']
/** Smallest first; numeric so "95 cm" comes before "100 cm". */
const bySize = (list: string[]) => [...list].sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }))

const chipBtn = 'h-9 rounded-full border px-3 text-xs font-semibold transition-colors'

type Props = { value: Color[]; onChange: (v: Color[]) => void; error?: string; images?: { assetRef: string }[] }

export function ColorField({ value, onChange, error, images = [] }: Props) {
  const has = (name: string) => value.some((c) => c.name.trim().toLowerCase() === name.toLowerCase())
  const update = (i: number, patch: Partial<Color>) => onChange(value.map((c, j) => (j === i ? { ...c, ...patch } : c)))

  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
        Màu sắc
        <HelpTip text={'Bấm một màu có sẵn để thêm nhanh. Không có màu phù hợp thì bấm "+ Màu khác", đặt tên rồi bấm ô màu để chọn.\nBấm lại màu đã chọn để bỏ. Sản phẩm chỉ có một màu thì có thể bỏ trống.\nỞ mỗi màu, bấm vào ảnh của màu đó: khách bấm chọn màu thì ảnh lớn đổi theo.'} />
      </p>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Màu có sẵn">
        {PRESET_COLORS.map((c) => {
          const on = has(c.name)
          return (
            <button
              key={c.name}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((x) => x.name.trim().toLowerCase() !== c.name.toLowerCase()) : [...value, c])}
              className={`${chipBtn} inline-flex items-center gap-2 pl-1.5 ${on ? 'border-ink bg-ink text-white' : 'border-border-strong bg-white text-ink hover:border-ink'}`}
            >
              <span className="h-6 w-6 rounded-full ring-1 ring-black/15" style={{ backgroundColor: c.hex }} />
              {c.name}
              {on && <span aria-hidden>✓</span>}
            </button>
          )
        })}
      </div>

      {value.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border-strong px-3.5 py-3 text-sm text-ink-3">Chưa chọn màu nào. Trang sản phẩm sẽ không hiện mục màu.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {value.map((c, i) => (
            <li key={i} className="flex flex-col gap-2.5 rounded-lg border border-border bg-surface p-2.5">
              <div className="flex flex-wrap items-center gap-2">
              <label className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-full ring-1 ring-black/15" style={{ backgroundColor: c.hex }} title="Bấm để đổi màu">
                <span className="sr-only">Mã màu {c.name || i + 1}</span>
                <input type="color" value={c.hex} onChange={(e) => update(i, { hex: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" />
              </label>
              <input aria-label={`Tên màu ${i + 1}`} value={c.name} onChange={(e) => update(i, { name: e.target.value })} placeholder="Tên màu, ví dụ: Nâu bò" className={`${inputCls} !h-10 !w-48`} />
              <span className="text-xs text-ink-3">Bấm vòng tròn để đổi màu</span>
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="ml-auto h-10 rounded-md px-2.5 text-xs font-semibold text-danger hover:bg-danger-soft">Xóa</button>
              </div>
              {images.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-2">
                  <span className="w-full sm:w-auto">Ảnh của màu này:</span>
                  {images.map((img, k) => {
                    const on = c.imageRef === img.assetRef
                    return (
                      <button
                        key={img.assetRef}
                        type="button"
                        aria-pressed={on}
                        aria-label={`Dùng ảnh ${k + 1} cho màu ${c.name || i + 1}`}
                        onClick={() => update(i, { imageRef: on ? undefined : img.assetRef })}
                        className={`overflow-hidden rounded-md transition-all ${on ? 'ring-2 ring-accent ring-offset-1' : 'opacity-60 ring-1 ring-border hover:opacity-100'}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imageUrl({ asset: { _ref: img.assetRef } }, { width: 80, aspect: 4 / 5 })} alt="" width={36} height={45} className="h-[45px] w-9 object-cover" />
                      </button>
                    )
                  })}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={() => onChange([...value, { name: '', hex: '#6b4426' }])} className="h-10 self-start rounded-md border border-border-strong bg-surface px-3 text-xs font-semibold text-ink hover:border-ink">
        + Màu khác
      </button>
      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
    </div>
  )
}

export function SizeField({ value, onChange, error }: { value: string[]; onChange: (v: string[]) => void; error?: string }) {
  const [draft, setDraft] = useState('')
  const has = (s: string) => value.some((x) => x.toLowerCase() === s.toLowerCase())
  const add = (raw: string) => {
    const items = raw.split(',').map((s) => s.trim()).filter((s) => s && !has(s))
    if (items.length) onChange(bySize([...value, ...items]))
    setDraft('')
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
        Size / Kiểu dáng
        <HelpTip text={'Thắt lưng: chiều dài dây, ví dụ 105 cm.\nVí da: kiểu dáng, ví dụ Ví ngang, Ví đứng, Có hộp quà.\nTrên web, size có số cm hiện là "Chiều dài", còn lại hiện là "Kiểu dáng".\nGõ size khác rồi bấm Enter hoặc nút Thêm. Bấm × trên thẻ để bỏ.'} />
      </p>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Size gợi ý">
        {PRESET_SIZES.map((s) => {
          const on = has(s)
          return (
            <button
              key={s}
              type="button"
              aria-pressed={on}
              onClick={() => (on ? onChange(value.filter((x) => x.toLowerCase() !== s.toLowerCase())) : onChange(bySize([...value, s])))}
              className={`${chipBtn} ${on ? 'border-ink bg-ink text-white' : 'border-border-strong bg-white text-ink hover:border-ink'}`}
            >
              {s}
            </button>
          )
        })}
      </div>

      {value.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border-strong px-3.5 py-3 text-sm text-ink-3">Chưa có size nào. Trang sản phẩm sẽ không hiện mục size.</p>
      ) : (
        <ul className="flex flex-wrap gap-2" aria-label="Size đã chọn">
          {value.map((s) => (
            <li key={s} className="inline-flex h-9 items-center gap-1 rounded-full border border-border-strong bg-surface pl-3 pr-1 text-sm font-medium text-ink">
              {s}
              <button type="button" aria-label={`Bỏ size ${s}`} onClick={() => onChange(value.filter((x) => x !== s))} className="flex h-7 w-7 items-center justify-center rounded-full text-ink-3 hover:bg-danger-soft hover:text-danger">
                ×
              </button>
            </li>
          ))}
        </ul>
      )}


      <div className="flex gap-2">
        <input
          aria-label="Thêm size khác"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add(draft)
            }
          }}
          placeholder="Size khác, ví dụ: 130 cm"
          className={`${inputCls} !h-10 max-w-60`}
        />
        <button type="button" onClick={() => add(draft)} disabled={!draft.trim()} className="h-10 rounded-md border border-border-strong bg-surface px-3 text-xs font-semibold text-ink hover:border-ink disabled:opacity-50">
          Thêm
        </button>
      </div>
      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
    </div>
  )
}

type TableProps = { colors: Color[]; sizes: string[]; value: Variant[]; onChange: (v: Variant[]) => void; basePrice: number; productSku: string }

/** One row per color × size, like Shopee's "phân loại hàng". Blank price = product price; blank code = automatic. */
export function VariantTable({ colors, sizes, value, onChange, basePrice, productSku }: TableProps) {
  const rows = syncVariants(colors.map((c) => c.name.trim()).filter(Boolean), sizes, value)
  if (rows.length === 0) return null
  const update = (i: number, patch: Partial<Variant>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const skuHint = productSku.trim() && /-\d+$/.test(productSku.trim()) ? productSku.trim() : 'mã sản phẩm'

  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
        Bảng phân loại ({rows.length})
        <HelpTip text={'Mỗi dòng là một lựa chọn khách có thể mua, giống "phân loại hàng" trên Shopee.\nÔ giá để trống = dùng giá bán. Chỉ điền dòng nào có giá khác.\nMã phân loại để trống sẽ tự tạo khi lưu.\nBỏ tick "Còn bán" khi phân loại đó hết hàng: trên web nút đó hiện mờ, ghi Hết hàng.'} />
      </p>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-surface text-left text-xs text-ink-2">
            <tr>
              <th className="px-3 py-2 font-semibold">Phân loại</th>
              <th className="px-3 py-2 font-semibold">Mã phân loại</th>
              <th className="px-3 py-2 font-semibold">Giá (₫)</th>
              <th className="px-3 py-2 text-center font-semibold">Còn bán</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-white">
            {rows.map((r, i) => {
              const label = [r.color, r.size].filter(Boolean).join(' – ')
              return (
                <tr key={label} className={r.available ? '' : 'bg-surface/60 text-ink-3'}>
                  <td className="whitespace-nowrap px-3 py-2 font-medium">{label}</td>
                  <td className="px-3 py-1.5">
                    <input aria-label={`Mã phân loại ${label}`} value={r.sku} onChange={(e) => update(i, { sku: e.target.value })} placeholder={variantSku(skuHint === 'mã sản phẩm' ? 'SP' : skuHint, r.color, r.size)} className={`${inputCls} !h-9 !w-52 text-xs`} />
                  </td>
                  <td className="px-3 py-1.5">
                    <input
                      aria-label={`Giá ${label}`}
                      inputMode="numeric"
                      value={formatPriceInput(r.price ?? null)}
                      onChange={(e) => {
                        const n = parsePriceInput(e.target.value)
                        update(i, n == null ? { price: undefined } : { price: n })
                      }}
                      placeholder={formatPriceInput(basePrice) || 'Giá bán'}
                      className={`${inputCls} !h-9 !w-36 tabular-nums`}
                    />
                  </td>
                  <td className="px-3 py-1.5 text-center">
                    <input type="checkbox" aria-label={`Còn bán ${label}`} checked={r.available} onChange={(e) => update(i, { available: e.target.checked })} className="h-5 w-5 accent-[#1f1813]" />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-ink-3">Chữ mờ trong ô là giá trị sẽ dùng nếu để trống.</p>
    </div>
  )
}
