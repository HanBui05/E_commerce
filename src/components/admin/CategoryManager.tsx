'use client'
import { SaveToast } from './SaveToast'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { deleteCategoryAction, reorderCategoriesAction, saveCategoryAction } from '@/app/admin/(panel)/actions/site'
import type { ImageInput } from '@/lib/validation'
import { Field, Toggle, inputCls } from './fields'
import { ImageManager } from './ImageManager'
import { useSave } from './useSave'

export type CategoryRow = { _id?: string; _rev?: string; name: string; slug: string; description: string; visible: boolean; image?: ImageInput; productCount?: number }

export function CategoryManager({ rows }: { rows: CategoryRow[] }) {
  const addBox = useRef<HTMLDetailsElement>(null)
  const router = useRouter()
  const order = useSave()
  const move = (i: number, d: number) => {
    const ids = rows.map((r) => r._id!)
    ;[ids[i], ids[i + d]] = [ids[i + d], ids[i]]
    order.run(() => reorderCategoriesAction(ids), () => router.refresh())
  }
  return (
    <div className="flex flex-col gap-4">
      {order.result && !order.result.ok && (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          {order.result.error}
        </p>
      )}
      {rows.map((r, i) => (
        <CategoryEditor key={r._id} row={r} onMove={(d) => move(i, d)} first={i === 0} last={i === rows.length - 1} />
      ))}
      <details ref={addBox} className="group rounded-xl border-2 border-dashed border-border-strong bg-white transition-colors open:border-solid open:border-border hover:border-accent">
        <summary className="flex cursor-pointer list-none items-center gap-3 p-5 text-base font-semibold text-ink [&::-webkit-details-marker]:hidden">
          <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-2xl leading-none text-white transition-transform group-open:rotate-45">+</span>
          <span className="group-open:hidden">Thêm danh mục mới</span>
          <span className="hidden text-ink-2 group-open:inline">Đóng</span>
        </summary>
        <div className="px-5 pb-5">
          {/* Closes after a create so the new category shows in the list above and this box is clean. */}
          <CategoryEditor row={{ name: '', slug: '', description: '', visible: true }} embedded onCreated={() => addBox.current?.removeAttribute('open')} />
        </div>
      </details>
    </div>
  )
}

function CategoryEditor({ row, onMove, first, last, embedded, onCreated }: { row: CategoryRow; onMove?: (d: number) => void; first?: boolean; last?: boolean; embedded?: boolean; onCreated?: () => void }) {
  const router = useRouter()
  const [v, setV] = useState(row)
  // reorderCategories() changes every document's _rev; pick up the fresh one or the next save reports a conflict.
  const [seenRev, setSeenRev] = useState(row._rev)
  if (row._rev !== seenRev) {
    setSeenRev(row._rev)
    setV((p) => ({ ...p, _rev: row._rev }))
  }
  const save = useSave()
  const del = useSave()
  const submit = () =>
    save.run(
      () => saveCategoryAction({ name: v.name, slug: v.slug, description: v.description, visible: v.visible, image: v.image }, { id: row._id, rev: v._rev }),
      (r) => {
        if (!row._id) {
          setV({ name: '', slug: '', description: '', visible: true })
          onCreated?.()
        }
        else setV((p) => ({ ...p, _rev: r.rev }))
        router.refresh()
      },
    )
  return (
    <div className={`flex flex-col gap-4 ${embedded ? '' : 'rounded-xl border border-border bg-white p-5'}`}>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Tên danh mục *" error={save.err('name')}>
          <input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} className={inputCls} />
        </Field>
        <Field label="Đường dẫn" hint="Để trống sẽ tự tạo từ tên.">
          <input value={v.slug} onChange={(e) => setV({ ...v, slug: e.target.value })} className={inputCls} />
        </Field>
        <Field label="Mô tả ngắn" error={save.err('description')}>
          <input value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} className={inputCls} />
        </Field>
      </div>
      <ImageManager multiple={false} label="Ảnh danh mục (không bắt buộc)" value={v.image ? [v.image] : []} onChange={(imgs) => setV({ ...v, image: imgs[0] })} />
      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <Toggle label="Hiển thị" checked={v.visible} onChange={(b) => setV({ ...v, visible: b })} />
        {row.productCount != null && (
          <span className="rounded-md bg-surface px-2.5 py-1 text-xs font-medium text-ink-2 tabular-nums">
            {row.productCount} sản phẩm
          </span>
        )}
        <span role="status" className="ml-auto text-sm font-medium text-ink-2">{save.pending ? 'Đang lưu…' : del.message}</span>
        <SaveToast result={save.result} />
        {onMove && (
          <>
            <button type="button" disabled={first} onClick={() => onMove(-1)} aria-label={`Đưa ${row.name} lên`} className="h-10 w-10 rounded-lg border border-border bg-white text-sm hover:border-ink disabled:opacity-30">↑</button>
            <button type="button" disabled={last} onClick={() => onMove(1)} aria-label={`Đưa ${row.name} xuống`} className="h-10 w-10 rounded-lg border border-border bg-white text-sm hover:border-ink disabled:opacity-30">↓</button>
          </>
        )}
        {row._id && (
          <button
            type="button"
            onClick={() => confirm(`Xóa danh mục "${row.name}"?`) && del.run(() => deleteCategoryAction(row._id!), () => router.refresh())}
            className="h-10 rounded-lg px-3 text-xs font-semibold text-danger hover:bg-danger-soft"
          >
            Xóa
          </button>
        )}
        <button type="button" disabled={save.pending} onClick={submit} className="btn btn-primary h-10 min-h-10 px-5 text-sm">
          {row._id ? 'Lưu' : 'Thêm'}
        </button>
      </div>
    </div>
  )
}
