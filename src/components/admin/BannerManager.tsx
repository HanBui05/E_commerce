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
      <p className="text-sm text-ink-2">Banner đầu tiên hiện trên trang chủ. Ảnh máy tính nên ngang 1920×800, ảnh điện thoại dọc 900×1200.</p>
      {rows.map((r, i) => (
        <BannerEditor key={r._id} row={r} onMove={(d) => move(i, d)} first={i === 0} last={i === rows.length - 1} />
      ))}
      <details className="bg-white p-4">
        <summary className="min-h-11 cursor-pointer font-semibold">+ Thêm banner</summary>
        <BannerEditor row={{ alt: '', link: '', visible: true }} />
      </details>
    </div>
  )
}

function BannerEditor({ row, onMove, first, last }: { row: BannerRow; onMove?: (d: number) => void; first?: boolean; last?: boolean }) {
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
    <div className="flex flex-col gap-3 bg-white p-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <ImageManager multiple={false} label="Ảnh máy tính *" value={v.imageDesktop ? [v.imageDesktop] : []} onChange={(i) => setV({ ...v, imageDesktop: i[0] })} />
          {save.err('imageDesktop') && <p role="alert" className="text-xs text-oxblood">{save.err('imageDesktop')}</p>}
        </div>
        <div>
          <ImageManager multiple={false} label="Ảnh điện thoại *" value={v.imageMobile ? [v.imageMobile] : []} onChange={(i) => setV({ ...v, imageMobile: i[0] })} />
          {save.err('imageMobile') && <p role="alert" className="text-xs text-oxblood">{save.err('imageMobile')}</p>}
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Mô tả banner *" error={save.err('alt')}>
          <input value={v.alt} onChange={(e) => setV({ ...v, alt: e.target.value })} className={inputCls} />
        </Field>
        <Field label="Link khi bấm" hint="Ví dụ /san-pham hoặc https://…" error={save.err('link')}>
          <input value={v.link} onChange={(e) => setV({ ...v, link: e.target.value })} className={inputCls} />
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Toggle label="Hiển thị" checked={v.visible} onChange={(b) => setV({ ...v, visible: b })} />
        <span role="status" className="ml-auto text-sm">{save.message || del.message}</span>
        {onMove && (
          <>
            <button type="button" disabled={first} onClick={() => onMove(-1)} aria-label="Đưa banner lên" className="h-11 w-11 border border-ink/20 disabled:opacity-30">↑</button>
            <button type="button" disabled={last} onClick={() => onMove(1)} aria-label="Đưa banner xuống" className="h-11 w-11 border border-ink/20 disabled:opacity-30">↓</button>
          </>
        )}
        {row._id && (
          <button type="button" onClick={() => confirm('Xóa banner này?') && del.run(() => deleteBannerAction(row._id!), () => router.refresh())} className="h-11 px-3 text-sm text-oxblood underline">
            Xóa
          </button>
        )}
        <button type="button" disabled={save.pending} onClick={submit} className="btn btn-dark">{row._id ? 'Lưu' : 'Thêm'}</button>
      </div>
    </div>
  )
}
