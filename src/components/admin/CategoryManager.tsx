'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { deleteCategoryAction, reorderAction, saveCategoryAction } from '@/app/admin/(panel)/actions/site'
import type { ImageInput } from '@/lib/validation'
import { Field, Toggle, inputCls } from './fields'
import { ImageManager } from './ImageManager'
import { useSave } from './useSave'

export type CategoryRow = { _id?: string; _rev?: string; name: string; slug: string; description: string; visible: boolean; image?: ImageInput; productCount?: number }

export function CategoryManager({ rows }: { rows: CategoryRow[] }) {
  const router = useRouter()
  const order = useSave()
  const move = (i: number, d: number) => {
    const ids = rows.map((r) => r._id!)
    ;[ids[i], ids[i + d]] = [ids[i + d], ids[i]]
    order.run(() => reorderAction('category', ids), () => router.refresh())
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
      <details className="rounded-xl border border-dashed border-border-strong bg-white p-5">
        <summary className="min-h-10 cursor-pointer text-sm font-semibold text-ink">+ Thêm danh mục mới</summary>
        <div className="mt-4">
          <CategoryEditor row={{ name: '', slug: '', description: '', visible: true }} embedded />
        </div>
      </details>
    </div>
  )
}

function CategoryEditor({ row, onMove, first, last, embedded }: { row: CategoryRow; onMove?: (d: number) => void; first?: boolean; last?: boolean; embedded?: boolean }) {
  const router = useRouter()
  const [v, setV] = useState(row)
  // reorder() changes every document's _rev; pick up the fresh one or the next save reports a conflict.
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
        if (!row._id) setV({ name: '', slug: '', description: '', visible: true })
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
        <span role="status" className="ml-auto text-sm font-medium text-ink-2">{save.message || del.message}</span>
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
