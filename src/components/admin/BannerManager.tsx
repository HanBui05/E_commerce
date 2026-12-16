'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { deleteBannerAction, reorderAction, saveBannerAction } from '@/app/admin/(panel)/actions/site'
import type { ImageInput } from '@/lib/validation'
import { Field, Toggle, inputCls } from './fields'
import { ImageManager } from './ImageManager'
import { useSave } from './useSave'

export type BannerRow = { _id?: string; _rev?: string; imageDesktop?: ImageInput; imageMobile?: ImageInput; alt: string; link: string; visible: boolean }

export function BannerManager({ rows }: { rows: BannerRow[] }) {
  const router = useRouter()
  const order = useSave()
  const move = (i: number, d: number) => {
    const ids = rows.map((r) => r._id!)
    ;[ids[i], ids[i + d]] = [ids[i + d], ids[i]]
    order.run(() => reorderAction('banner', ids), () => router.refresh())
  }
  return (
    <div className="flex flex-col gap-4">
      <p className="rounded-xl border border-border bg-white px-4 py-3 text-xs leading-relaxed text-ink-2">
        Các banner đang bật hiển thị sẽ chạy luân phiên ở đầu trang chủ. Khuyến nghị ảnh máy tính ngang <strong>1920×800px</strong>, ảnh điện thoại dọc <strong>900×1200px</strong>.
      </p>
      {rows.map((r, i) => (
        <BannerEditor key={r._id} row={r} onMove={(d) => move(i, d)} first={i === 0} last={i === rows.length - 1} />
      ))}
      <details className="rounded-xl border border-dashed border-border-strong bg-white p-5">
        <summary className="min-h-10 cursor-pointer text-sm font-semibold text-ink">+ Thêm banner mới</summary>
        <div className="mt-4">
          <BannerEditor row={{ alt: '', link: '', visible: true }} embedded />
        </div>
      </details>
    </div>
  )
}

function BannerEditor({ row, onMove, first, last, embedded }: { row: BannerRow; onMove?: (d: number) => void; first?: boolean; last?: boolean; embedded?: boolean }) {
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
      () => saveBannerAction({ imageDesktop: v.imageDesktop, imageMobile: v.imageMobile, alt: v.alt, link: v.link, visible: v.visible }, { id: row._id, rev: v._rev }),
      (r) => {
        if (!row._id) setV({ alt: '', link: '', visible: true })
        else setV((p) => ({ ...p, _rev: r.rev }))
        router.refresh()
      },
    )
  return (
    <div className={`flex flex-col gap-4 ${embedded ? '' : 'rounded-xl border border-border bg-white p-5'}`}>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <ImageManager multiple={false} label="Ảnh máy tính *" value={v.imageDesktop ? [v.imageDesktop] : []} onChange={(i) => setV({ ...v, imageDesktop: i[0] })} />
          {save.err('imageDesktop') && <p role="alert" className="mt-1.5 text-xs font-medium text-danger">{save.err('imageDesktop')}</p>}
        </div>
        <div>
          <ImageManager multiple={false} label="Ảnh điện thoại *" value={v.imageMobile ? [v.imageMobile] : []} onChange={(i) => setV({ ...v, imageMobile: i[0] })} />
          {save.err('imageMobile') && <p role="alert" className="mt-1.5 text-xs font-medium text-danger">{save.err('imageMobile')}</p>}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Mô tả banner *" error={save.err('alt')}>
          <input value={v.alt} onChange={(e) => setV({ ...v, alt: e.target.value })} className={inputCls} />
        </Field>
        <Field label="Link khi bấm" hint="Ví dụ /san-pham hoặc https://…" error={save.err('link')}>
          <input value={v.link} onChange={(e) => setV({ ...v, link: e.target.value })} className={inputCls} />
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <Toggle label="Hiển thị" checked={v.visible} onChange={(b) => setV({ ...v, visible: b })} />
        <span role="status" className="ml-auto text-sm font-medium text-ink-2">{save.message || del.message}</span>
        {onMove && (
          <>
            <button type="button" disabled={first} onClick={() => onMove(-1)} aria-label="Đưa banner lên" className="h-10 w-10 rounded-lg border border-border bg-white text-sm hover:border-ink disabled:opacity-30">↑</button>
            <button type="button" disabled={last} onClick={() => onMove(1)} aria-label="Đưa banner xuống" className="h-10 w-10 rounded-lg border border-border bg-white text-sm hover:border-ink disabled:opacity-30">↓</button>
          </>
        )}
        {row._id && (
          <button type="button" onClick={() => confirm('Xóa banner này?') && del.run(() => deleteBannerAction(row._id!), () => router.refresh())} className="h-10 rounded-lg px-3 text-xs font-semibold text-danger hover:bg-danger-soft">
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
