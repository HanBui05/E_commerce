'use client'
import { SaveToast } from './SaveToast'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { savePostAction } from '@/app/admin/(panel)/actions/posts'
import type { PostInput } from '@/lib/validation'
import { Field, Section, Toggle, inputCls, textareaCls } from './fields'
import { ImageManager } from './ImageManager'
import { RichTextEditor } from './RichTextEditor'
import { SeoPreview } from './SeoPreview'
import { useSave } from './useSave'
import { useUnsavedWarning } from './useUnsavedWarning'

type Option = { _id: string; name: string; sku?: string }
const MAX_RELATED = 4

export function PostForm({ id, rev, initial, products, justCreated }: { id?: string; rev?: string; initial: PostInput; products: Option[]; justCreated?: boolean }) {
  const router = useRouter()
  const [v, setV] = useState(initial)
  const [currentRev, setRev] = useState(rev)
  const [dirty, setDirty] = useState(false)
  const [q, setQ] = useState('')
  const save = useSave()
  useUnsavedWarning(dirty)
  const set = <K extends keyof PostInput>(k: K, val: PostInput[K]) => (setV((p) => ({ ...p, [k]: val })), setDirty(true))

  const submit = () =>
    save.run(
      () => savePostAction(v, { id, rev: currentRev }),
      (r) => {
        setDirty(false)
        setRev(r.rev)
        const slug = (r as { slug?: string }).slug
        if (slug) setV((p) => ({ ...p, slug }))
        if (!id) router.replace(`/admin/blog/${r.id}?moi=1`)
      },
    )

  const chosen = v.relatedProductIds.map((pid) => products.find((p) => p._id === pid)).filter((p): p is Option => Boolean(p))
  const needle = q.trim().toLowerCase()
  const matches = needle
    ? products.filter((p) => !v.relatedProductIds.includes(p._id) && `${p.name} ${p.sku ?? ''}`.toLowerCase().includes(needle)).slice(0, 8)
    : []

  return (
    <div className="flex flex-col gap-5 pb-24">
      {justCreated && (
        <p role="status" className="rounded-xl border border-success/30 bg-success-soft px-4 py-3 text-sm font-medium text-success">
          Đã tạo bài viết.
        </p>
      )}
      <Section title="Nội dung bài viết">
        <Field label="Tiêu đề *" error={save.err('title')}>
          <input value={v.title} onChange={(e) => set('title', e.target.value)} className={inputCls} />
        </Field>
        <Field label="Đường dẫn trên web" hint="Phần cuối của link bài viết. Để trống, web tự tạo từ tiêu đề." error={save.err('slug')}>
          <input value={v.slug} onChange={(e) => set('slug', e.target.value)} className={inputCls} />
        </Field>
        <Field label={`Tóm tắt (${v.excerpt.length}/200)`} hint="Hiện ở danh sách bài và khi chia sẻ." error={save.err('excerpt')}>
          <textarea value={v.excerpt} maxLength={200} rows={3} onChange={(e) => set('excerpt', e.target.value)} className={textareaCls} />
        </Field>
        <div>
          <ImageManager multiple={false} label="Ảnh bìa (bắt buộc khi đăng)" value={v.coverImage ? [v.coverImage] : []} onChange={(i) => set('coverImage', i[0])} />
          {save.err('coverImage') && <p role="alert" className="mt-1.5 text-xs font-medium text-danger">{save.err('coverImage')}</p>}
        </div>
        <RichTextEditor label="Nội dung bài viết" allowImages value={v.content} onChange={(c) => set('content', c)} />
      </Section>

      <Section title={`Sản phẩm liên quan (${chosen.length}/${MAX_RELATED})`}>
        {chosen.length > 0 && (
          <ul className="flex flex-col gap-2">
            {chosen.map((p) => (
              <li key={p._id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface/50 px-3.5 py-1.5 text-sm">
                <span className="font-medium text-ink">{p.name}</span>
                <button type="button" onClick={() => set('relatedProductIds', v.relatedProductIds.filter((x) => x !== p._id))} className="h-9 rounded-md px-2.5 text-xs font-semibold text-danger hover:bg-danger-soft">
                  Bỏ
                </button>
              </li>
            ))}
          </ul>
        )}
        {chosen.length < MAX_RELATED && (
          <Field label="Tìm sản phẩm để thêm">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Gõ tên hoặc mã SP..." className={inputCls} />
          </Field>
        )}
        {matches.length > 0 && chosen.length < MAX_RELATED && (
          <ul className="flex flex-col gap-1 rounded-lg border border-border bg-surface p-1.5">
            {matches.map((p) => (
              <li key={p._id}>
                <button type="button" onClick={() => (set('relatedProductIds', [...v.relatedProductIds, p._id]), setQ(''))} className="flex min-h-10 w-full items-center justify-between rounded-md px-3 text-left text-sm transition-colors hover:bg-white">
                  <span>+ {p.name}</span>
                  {p.sku && <span className="text-xs text-ink-3">{p.sku}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
        {save.err('relatedProductIds') && <p role="alert" className="text-xs font-medium text-danger">{save.err('relatedProductIds')}</p>}
      </Section>

      <Section title="Xuất bản">
        <Field label="Ngày đăng" error={save.err('publishedAt')}>
          {/* date only: keeps the stored time and avoids timezone shifts between server and browser */}
          <input type="date" value={v.publishedAt.slice(0, 10)} onChange={(e) => e.target.value && set('publishedAt', e.target.value + v.publishedAt.slice(10))} className={`${inputCls} !w-48`} />
        </Field>
        <Toggle label="Hiển thị trên web" checked={v.visible} onChange={(b) => set('visible', b)} />
      </Section>

      <Section title="Hiện trên Google và khi gửi link (không bắt buộc)">
        <Field label={`Tiêu đề (${v.seoTitle.length}/70 ký tự)`} hint="Để trống sẽ dùng tiêu đề bài." error={save.err('seoTitle')}>
          <input value={v.seoTitle} maxLength={70} onChange={(e) => set('seoTitle', e.target.value)} className={inputCls} />
        </Field>
        <Field label={`Mô tả ngắn (${v.seoDescription.length}/160 ký tự)`} hint="Để trống sẽ dùng tóm tắt." error={save.err('seoDescription')}>
          <textarea value={v.seoDescription} maxLength={160} rows={2} onChange={(e) => set('seoDescription', e.target.value)} className={textareaCls} />
        </Field>
        <SeoPreview title={v.seoTitle || v.title} description={v.seoDescription || v.excerpt} path={`/blog/${v.slug || '…'}`} />
      </Section>

      <div className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-end gap-3 border-t border-border bg-white/95 px-5 py-3 shadow-[0_-6px_20px_-14px_rgb(18_19_22/0.16)] backdrop-blur-md md:left-64">
        <span role="status" className="mr-auto text-sm font-medium text-ink-2">{save.pending ? 'Đang lưu…' : ''}</span>
        <SaveToast result={save.result} />
        {id && v.visible && v.slug && (
          <a href={`/blog/${v.slug}`} target="_blank" rel="noreferrer" className="btn btn-secondary h-10 min-h-10 px-4 text-sm">
            Xem trên web ↗
          </a>
        )}
        <button type="button" disabled={save.pending} onClick={submit} className="btn btn-primary h-10 min-h-10 px-6 text-sm disabled:opacity-60">
          {save.pending ? 'Đang lưu…' : 'Lưu bài viết'}
        </button>
      </div>
    </div>
  )
}
