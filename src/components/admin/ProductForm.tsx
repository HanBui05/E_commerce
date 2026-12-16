'use client'
import Link from 'next/link'
import { useActionState, useState } from 'react'
import { saveProductAction, type SaveState } from '@/app/admin/(panel)/actions/products'
import { marketplaceOf } from '@/lib/marketplace'
import type { ProductInput } from '@/lib/validation'
import { Field, Section, Toggle, formatPriceInput, inputCls, parsePriceInput } from './fields'
import { ImageManager } from './ImageManager'
import { RichTextEditor } from './RichTextEditor'
import { SeoPreview } from './SeoPreview'
import { useUnsavedWarning } from './useUnsavedWarning'

type Props = { id?: string; rev?: string; initial: ProductInput; categories: { _id: string; name: string }[]; justCreated?: boolean }

export function ProductForm({ id, rev: initialRev, initial, categories, justCreated }: Props) {
  const [v, setV] = useState(initial)
  const [dirty, setDirty] = useState(false)
  const [rev, setRev] = useState(initialRev)
  const [linkHints, setLinkHints] = useState<Record<string, string>>({})
  const [state, action, pending] = useActionState<SaveState, FormData>(saveProductAction, justCreated ? { ok: true } : {})
  const [seenSave, setSeenSave] = useState<number>()
  useUnsavedWarning(dirty)

  // Adopt the new revision/slug once per successful save (state update during render, no effect).
  if (state.ok && state.savedAt && state.savedAt !== seenSave) {
    setSeenSave(state.savedAt)
    if (state.rev) setRev(state.rev)
    if (state.slug) setV((p) => ({ ...p, slug: state.slug! }))
    setDirty(false)
  }

  const set = <K extends keyof ProductInput>(k: K, val: ProductInput[K]) => {
    setV((p) => ({ ...p, [k]: val }))
    setDirty(true)
  }
  const err = (k: string) => state.fieldErrors?.[k]
  const errPrefix = (k: string) => Object.entries(state.fieldErrors ?? {}).find(([key]) => key.startsWith(k + '.'))?.[1]

  const checkLink = (field: 'shopeeUrl' | 'tiktokUrl', platform: 'shopee' | 'tiktok') => {
    const url = v[field].trim()
    const ok = !url || marketplaceOf(url) === platform
    setLinkHints((h) => ({ ...h, [field]: ok ? '' : `Link không phải của ${platform === 'shopee' ? 'Shopee' : 'TikTok Shop'} (phải bắt đầu bằng https://).` }))
  }

  return (
    <form action={action} className="flex flex-col gap-5 pb-24">
      <input type="hidden" name="id" value={id ?? ''} />
      <input type="hidden" name="rev" value={rev ?? ''} />
      <input type="hidden" name="payload" value={JSON.stringify(v)} />

      <Section title="Thông tin cơ bản">
        <Field label="Tên sản phẩm *" error={err('name')}>
          <input value={v.name} onChange={(e) => set('name', e.target.value)} aria-invalid={Boolean(err('name'))} className={inputCls} />
        </Field>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Đường dẫn (slug)" hint="Để trống sẽ tự tạo từ tên." error={err('slug')}>
            <input value={v.slug} onChange={(e) => set('slug', e.target.value)} className={inputCls} />
          </Field>
          <Field label="Mã sản phẩm" error={err('sku')}>
            <input value={v.sku} onChange={(e) => set('sku', e.target.value)} className={inputCls} />
          </Field>
          <Field label="Danh mục *" error={err('categoryId')}>
            <select value={v.categoryId} onChange={(e) => set('categoryId', e.target.value)} aria-invalid={Boolean(err('categoryId'))} className={inputCls}>
              <option value="">— Chọn danh mục —</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </Field>
        </div>
      </Section>

      <Section title="Giá">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Giá bán (₫) *" error={err('price')}>
            <input inputMode="numeric" value={formatPriceInput(v.price)} onChange={(e) => set('price', parsePriceInput(e.target.value) ?? 0)} className={inputCls} />
          </Field>
          <Field label="Giá gạch (₫)" hint="Để trống nếu không giảm giá." error={err('compareAtPrice')}>
            <input inputMode="numeric" value={formatPriceInput(v.compareAtPrice)} onChange={(e) => set('compareAtPrice', parsePriceInput(e.target.value))} className={inputCls} />
          </Field>
        </div>
      </Section>

      <Section title="Ảnh">
        <ImageManager value={v.images} onChange={(imgs) => set('images', imgs)} label="Ảnh sản phẩm (tỉ lệ 4:5, ảnh đầu tiên là ảnh đại diện)" />
        {(err('images') || errPrefix('images')) && <p role="alert" className="text-sm text-oxblood">{err('images') || errPrefix('images')}</p>}
      </Section>

      <Section title="Mô tả">
        <RichTextEditor label="Mô tả sản phẩm" value={v.description} onChange={(b) => set('description', b)} />
      </Section>

      <Section title="Thông số">
        <PairList
          items={v.specs.map((s) => [s.label, s.value])}
          labels={['Tên thông số', 'Giá trị']}
          onChange={(rows) => set('specs', rows.map(([label, value]) => ({ label, value })))}
          addLabel="+ Thêm thông số"
        />
        {errPrefix('specs') && <p role="alert" className="text-sm text-oxblood">{errPrefix('specs')}</p>}
      </Section>

      <Section title="Màu và size">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Màu</p>
          {v.colors.map((c, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <input aria-label={`Tên màu ${i + 1}`} value={c.name} onChange={(e) => set('colors', v.colors.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} placeholder="Đen" className={`${inputCls} w-40`} />
              <input type="color" aria-label={`Mã màu ${i + 1}`} value={c.hex} onChange={(e) => set('colors', v.colors.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))} className="h-11 w-14 border border-ink/25 bg-white" />
              <button type="button" onClick={() => set('colors', v.colors.filter((_, j) => j !== i))} className="h-11 px-2 text-sm text-oxblood underline">Xóa</button>
            </div>
          ))}
          <button type="button" onClick={() => set('colors', [...v.colors, { name: '', hex: '#1e1a17' }])} className="h-11 self-start text-sm underline">+ Thêm màu</button>
          {errPrefix('colors') && <p role="alert" className="text-sm text-oxblood">{errPrefix('colors')}</p>}
        </div>
        <Field label="Size" hint="Cách nhau bằng dấu phẩy, ví dụ: 105 cm, 110 cm, 115 cm" error={errPrefix('sizes')}>
          <input
            defaultValue={v.sizes.join(', ')}
            onChange={(e) => set('sizes', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
            className={inputCls}
          />
        </Field>
      </Section>

      <Section title="Link sàn">
        <Field label="Link Shopee" error={err('shopeeUrl') || linkHints.shopeeUrl}>
          <input type="url" value={v.shopeeUrl} onChange={(e) => set('shopeeUrl', e.target.value)} onBlur={() => checkLink('shopeeUrl', 'shopee')} placeholder="https://shopee.vn/…" className={inputCls} />
        </Field>
        <Field label="Link TikTok Shop" error={err('tiktokUrl') || linkHints.tiktokUrl}>
          <input type="url" value={v.tiktokUrl} onChange={(e) => set('tiktokUrl', e.target.value)} onBlur={() => checkLink('tiktokUrl', 'tiktok')} placeholder="https://vt.tiktok.com/…" className={inputCls} />
        </Field>
        <p className="text-xs text-ink-2">Không có link nào thì trang sản phẩm hiện nút liên hệ Zalo.</p>
      </Section>

      <Section title="Trạng thái">
        <Toggle label="Hiển thị trên web" checked={v.visible} onChange={(b) => set('visible', b)} />
        <Toggle label="Nổi bật (hiện ở trang chủ)" checked={v.featured} onChange={(b) => set('featured', b)} />
        <Toggle label="Hàng mới" checked={v.isNew} onChange={(b) => set('isNew', b)} />
      </Section>

      <Section title="SEO">
        <Field label="Tiêu đề SEO" hint={`${v.seoTitle.length}/70 · để trống sẽ dùng tên sản phẩm`} error={err('seoTitle')}>
          <input value={v.seoTitle} maxLength={70} onChange={(e) => set('seoTitle', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Mô tả SEO" hint={`${v.seoDescription.length}/160`} error={err('seoDescription')}>
          <textarea value={v.seoDescription} maxLength={160} onChange={(e) => set('seoDescription', e.target.value)} rows={3} className="border border-ink/25 bg-white p-3" />
        </Field>
        <SeoPreview title={v.seoTitle || v.name} description={v.seoDescription} path={`/san-pham/${v.slug || '…'}`} />
      </Section>

      <div className="fixed inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-end gap-3 border-t border-ink/15 bg-white px-5 py-3 md:left-60">
        <p role="status" aria-live="polite" className="mr-auto text-sm">
          {pending ? 'Đang lưu…' : state.ok && !dirty ? 'Đã lưu' : state.error ? <span className="text-oxblood">{state.error}</span> : dirty ? 'Có thay đổi chưa lưu' : ''}
        </p>
        {id && initial.visible && v.slug && (
          <Link href={`/san-pham/${v.slug}`} target="_blank" className="btn btn-ghost">Xem trên web ↗</Link>
        )}
        <button type="submit" disabled={pending} className="btn btn-dark disabled:opacity-60">{pending ? 'Đang lưu…' : 'Lưu'}</button>
      </div>
    </form>
  )
}

function PairList({ items, labels, onChange, addLabel }: { items: [string, string][]; labels: [string, string]; onChange: (rows: [string, string][]) => void; addLabel: string }) {
  return (
    <div className="flex flex-col gap-2">
      {items.map(([a, b], i) => (
        <div key={i} className="flex flex-wrap gap-2">
          <input aria-label={`${labels[0]} ${i + 1}`} placeholder={labels[0]} value={a} onChange={(e) => onChange(items.map((r, j) => (j === i ? [e.target.value, r[1]] : r)))} className={`${inputCls} w-48`} />
          <input aria-label={`${labels[1]} ${i + 1}`} placeholder={labels[1]} value={b} onChange={(e) => onChange(items.map((r, j) => (j === i ? [r[0], e.target.value] : r)))} className={`${inputCls} min-w-48 flex-1`} />
          <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="h-11 px-2 text-sm text-oxblood underline">Xóa</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, ['', '']])} className="h-11 self-start text-sm underline">{addLabel}</button>
    </div>
  )
}
