'use client'
import Link from 'next/link'
import { useActionState, useState } from 'react'
import { saveProductAction, type SaveState } from '@/app/admin/(panel)/actions/products'
import { marketplaceOf } from '@/lib/marketplace'
import type { ProductInput } from '@/lib/validation'
import { Field, Section, Toggle, formatPriceInput, inputCls, parsePriceInput, textareaCls } from './fields'
import { ImageManager } from './ImageManager'
import { RichTextEditor } from './RichTextEditor'
import { SeoPreview } from './SeoPreview'
import { useUnsavedWarning } from './useUnsavedWarning'
import { SaveToast } from './SaveToast'
import { ColorField, SizeField, VariantTable } from './VariantFields'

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
    if (state.slug) setV((p) => ({ ...p, slug: state.slug!, sku: state.sku ?? p.sku }))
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

  const savedHint = !v.visible
    ? { kind: 'warning' as const, title: 'Đã lưu, nhưng sản phẩm đang ẩn', detail: 'Khách chưa thấy sản phẩm này. Bật "Hiển thị trên web" ở mục Trạng thái hiển thị rồi bấm Lưu.' }
    : !v.featured && !v.isNew
      ? { title: 'Đã lưu thành công', detail: 'Sản phẩm đã hiện ở trang Tất cả sản phẩm. Muốn hiện ở trang chủ, bật "Nổi bật" hoặc "Hàng mới".' }
      : { title: 'Đã lưu thành công', detail: 'Sản phẩm đã hiện trên web và trang chủ.' }

  return (
    <form action={action} className="flex flex-col gap-5 pb-24">
      <SaveToast result={state} success={savedHint} />
      <input type="hidden" name="id" value={id ?? ''} />
      <input type="hidden" name="rev" value={rev ?? ''} />
      <input type="hidden" name="payload" value={JSON.stringify(v)} />

      <Section title="Thông tin cơ bản" help={'Tên sản phẩm hiện trên web và kết quả tìm kiếm.\nĐường dẫn là phần cuối link sản phẩm, để trống sẽ tự tạo từ tên.\nMã sản phẩm giúp khách báo đúng mẫu khi hỏi mua.'}>
        <Field label="Tên sản phẩm *" error={err('name')}>
          <input value={v.name} onChange={(e) => set('name', e.target.value)} aria-invalid={Boolean(err('name'))} className={inputCls} />
        </Field>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Đường dẫn trên web" hint="Phần cuối của link sản phẩm. Để trống, web tự tạo từ tên." error={err('slug')}>
            <input value={v.slug} onChange={(e) => set('slug', e.target.value)} className={inputCls} />
          </Field>
          <Field label="Mã sản phẩm" hint="Gõ tiền tố, ví dụ SP-TL, web tự thêm số: SP-TL-01, SP-TL-02… Để trống sẽ là SP-01." error={err('sku')}>
            <input value={v.sku} onChange={(e) => set('sku', e.target.value)} placeholder="VD: SP-TL" className={inputCls} />
          </Field>
          <Field
            label="Danh mục *"
            error={err('categoryId')}
            hint={categories.length === 0 ? <>Chưa có danh mục nào. <Link href="/admin/danh-muc" className="font-semibold text-accent underline">Tạo danh mục trước</Link>.</> : undefined}
          >
            <select value={v.categoryId} onChange={(e) => set('categoryId', e.target.value)} aria-invalid={Boolean(err('categoryId'))} className={inputCls}>
              <option value="">— Chọn danh mục —</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </Field>
        </div>
      </Section>

      <Section title="Ảnh sản phẩm" help={'Ảnh đầu tiên là ảnh bìa, hiện ở danh sách sản phẩm và trang chủ.\nKéo thả hoặc bấm mũi tên ↑ ↓ để đổi thứ tự.\nNên dùng ảnh dọc, rõ nét. Nếu ảnh bị cắt mất phần quan trọng, bấm "Chỉnh khung ảnh".'}>
        <ImageManager value={v.images} onChange={(imgs) => set('images', imgs)} label="Ảnh đầu tiên là ảnh bìa. Nên dùng ảnh dọc." />
        {(err('images') || errPrefix('images')) && <p role="alert" className="text-sm font-medium text-danger">{err('images') || errPrefix('images')}</p>}
      </Section>

      <Section title="Giá" help={'Giá bán hiện trên web kèm chữ "giá tham khảo".\nGiá gạch là giá gốc trước khi giảm; web tự tính % giảm. Không giảm giá thì để trống.'}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Giá bán (₫) *" error={err('price')}>
            <input inputMode="numeric" value={formatPriceInput(v.price)} onChange={(e) => set('price', parsePriceInput(e.target.value) ?? 0)} className={`${inputCls} tabular-nums`} />
          </Field>
          <Field label="Giá gạch (₫)" hint="Để trống nếu không giảm giá." error={err('compareAtPrice')}>
            <input inputMode="numeric" value={formatPriceInput(v.compareAtPrice)} onChange={(e) => set('compareAtPrice', parsePriceInput(e.target.value))} className={`${inputCls} tabular-nums`} />
          </Field>
        </div>
      </Section>

      <Section title="Màu và size" help={'Khách bấm chọn màu và size trên web để xem ảnh và giá, sau đó đặt hàng trên Shopee/TikTok Shop.\nChọn màu và size xong, bảng phân loại bên dưới tự tạo đủ các lựa chọn để bạn chỉnh giá, mã và tình trạng còn hàng.'}>
        <ColorField images={v.images} value={v.colors} onChange={(c) => set('colors', c)} error={errPrefix('colors')} />
        <SizeField value={v.sizes} onChange={(z) => set('sizes', z)} error={errPrefix('sizes')} />
        <VariantTable colors={v.colors} sizes={v.sizes} value={v.variants ?? []} onChange={(x) => set('variants', x)} basePrice={v.price} productSku={v.sku} />
      </Section>

      <Section optional title="Thông số" help={'Hiện thành bảng ở trang sản phẩm.\nĐiền giá trị cho dòng nào cần, dòng để trống sẽ không hiện. Đổi tên hoặc thêm dòng tùy ý.'}>
        <PairList
          items={v.specs.map((s) => [s.label, s.value])}
          labels={['Tên thông số', 'Giá trị']}
          valueHint={(label) => SPEC_EXAMPLES[label] ?? 'Giá trị'}
          onChange={(rows) => set('specs', rows.map(([label, value]) => ({ label, value })))}
          addLabel="+ Thêm thông số"
        />
        {errPrefix('specs') && <p role="alert" className="text-sm font-medium text-danger">{errPrefix('specs')}</p>}
      </Section>

      <Section optional title="Mô tả" help={'Viết giới thiệu, công dụng, chất liệu, cách dùng.\nDùng H2/H3 cho tiêu đề nhỏ, bấm "+ Ảnh" để chèn ảnh minh họa (ví dụ ảnh cận mặt khóa, ảnh đo size).'}>
        <RichTextEditor label="Mô tả sản phẩm" allowImages value={v.description} onChange={(b) => set('description', b)} />
      </Section>

      <Section title="Link sàn thương mại" help={'Dán link sản phẩm trên Shopee/TikTok Shop. Nút "Mua" trên web sẽ mở đúng link này.\nĐể trống cả hai thì web hiện nút liên hệ Zalo.'}>
        <Field label="Link Shopee" error={err('shopeeUrl') || linkHints.shopeeUrl}>
          <input type="url" value={v.shopeeUrl} onChange={(e) => set('shopeeUrl', e.target.value)} onBlur={() => checkLink('shopeeUrl', 'shopee')} placeholder="https://shopee.vn/…" className={inputCls} />
        </Field>
        <Field label="Link TikTok Shop" error={err('tiktokUrl') || linkHints.tiktokUrl}>
          <input type="url" value={v.tiktokUrl} onChange={(e) => set('tiktokUrl', e.target.value)} onBlur={() => checkLink('tiktokUrl', 'tiktok')} placeholder="https://vt.tiktok.com/…" className={inputCls} />
        </Field>
        <p className="text-xs text-ink-3">Nếu để trống cả hai link, trang sản phẩm hiện nút Zalo. Nút này lấy số Hotline hoặc link Zalo ở mục Thông tin shop, nên nhớ điền ở đó.</p>
      </Section>

      <Section title="Trạng thái hiển thị" help={'Tắt "Hiển thị" để ẩn sản phẩm khỏi web mà không xoá.\n"Nổi bật": hiện ở trang chủ. "Hàng mới": gắn nhãn Mới.'}>
        <div className="flex flex-col gap-1">
          <Toggle label="Hiển thị trên web" checked={v.visible} onChange={(b) => set('visible', b)} />
          <Toggle label="Nổi bật (hiện ở trang chủ)" checked={v.featured} onChange={(b) => set('featured', b)} />
          <Toggle label="Hàng mới" checked={v.isNew} onChange={(b) => set('isNew', b)} />
        </div>
      </Section>

      <Section title="Hiện trên Google và khi gửi link (không bắt buộc)" help={'Là dòng chữ khách thấy khi tìm trên Google hoặc khi bạn gửi link qua Zalo/Facebook.\nĐể trống, web tự dùng tên sản phẩm và đoạn đầu phần mô tả.'}>
        <Field label="Tiêu đề" hint={`${v.seoTitle.length}/70 ký tự · để trống sẽ dùng tên sản phẩm`} error={err('seoTitle')}>
          <input value={v.seoTitle} maxLength={70} onChange={(e) => set('seoTitle', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Mô tả ngắn" hint={`${v.seoDescription.length}/160 ký tự · để trống sẽ lấy đoạn đầu phần mô tả`} error={err('seoDescription')}>
          <textarea value={v.seoDescription} maxLength={160} onChange={(e) => set('seoDescription', e.target.value)} rows={3} className={textareaCls} />
        </Field>
        <SeoPreview title={v.seoTitle || v.name} description={v.seoDescription} path={`/san-pham/${v.slug || '…'}`} />
      </Section>

      <div className="fixed inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-end gap-3 border-t border-border bg-white/95 px-5 py-3 shadow-[0_-6px_20px_-14px_rgb(18_19_22/0.16)] backdrop-blur-md md:left-64">
        <p role="status" aria-live="polite" className="mr-auto text-sm font-medium">
          {pending ? (
            <span className="text-ink-2">Đang lưu…</span>
          ) : dirty ? (
            <span className="text-accent">Có thay đổi chưa lưu</span>
          ) : (
            ''
          )}
        </p>
        {id && initial.visible && v.slug && (
          <Link href={`/san-pham/${v.slug}`} target="_blank" className="btn btn-secondary h-10 min-h-10 px-4 text-sm">
            Xem trên web ↗
          </Link>
        )}
        <button type="submit" disabled={pending} className="btn btn-primary h-10 min-h-10 px-6 text-sm disabled:opacity-60">
          {pending ? 'Đang lưu…' : 'Lưu thay đổi'}
        </button>
      </div>
    </form>
  )
}

const SPEC_EXAMPLES: Record<string, string> = {
  'Chất liệu': 'VD: Da bò thật nguyên tấm',
  'Kích thước': 'VD: Bản 3.5 cm · hoặc 11 × 9.5 cm',
  'Bảo hành': 'VD: 12 tháng',
}

function PairList({ items, labels, onChange, addLabel, valueHint }: { items: [string, string][]; labels: [string, string]; onChange: (rows: [string, string][]) => void; addLabel: string; valueHint?: (label: string) => string }) {
  return (
    <div className="flex flex-col gap-2.5">
      {items.map(([a, b], i) => (
        <div key={i} className="flex flex-wrap gap-2">
          <input aria-label={`${labels[0]} ${i + 1}`} placeholder={labels[0]} value={a} onChange={(e) => onChange(items.map((r, j) => (j === i ? [e.target.value, r[1]] : r)))} className={`${inputCls} !w-48`} />
          <input aria-label={`${labels[1]} ${i + 1}`} placeholder={valueHint?.(a) ?? labels[1]} value={b} onChange={(e) => onChange(items.map((r, j) => (j === i ? [r[0], e.target.value] : r)))} className={`${inputCls} min-w-48 flex-1`} />
          <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="h-11 rounded-md px-2.5 text-xs font-semibold text-danger hover:bg-danger-soft">Xóa</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, ['', '']])} className="h-10 self-start rounded-md border border-border-strong bg-surface px-3 text-xs font-semibold text-ink hover:border-ink">{addLabel}</button>
    </div>
  )
}
