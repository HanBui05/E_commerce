'use client'
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useId, useState } from 'react'
import { imageUrl } from '@/lib/image'
import { shrinkImage } from '@/lib/shrink-image'
import { MAX_SEND_BYTES, checkUpload, isLowResolution } from '@/lib/upload-rules'
import type { ImageInput } from '@/lib/validation'
import { HotspotPicker } from './HotspotPicker'

/** hideNote: banners: no per-image note and no "Ảnh bìa" badge. */
type Props = { value: ImageInput[]; onChange: (v: ImageInput[]) => void; multiple?: boolean; label?: string; hideNote?: boolean }

export async function uploadImage(file: File): Promise<{ assetRef: string; width: number; height: number }> {
  const check = checkUpload(file)
  if (!check.ok) throw new Error(check.error)
  const small = await shrinkImage(file)
  if (small.size > MAX_SEND_BYTES) throw new Error('Ảnh vẫn quá nặng sau khi thu nhỏ. Hãy chọn ảnh khác.')
  const body = new FormData()
  body.append('file', small)
  const res = await fetch('/api/admin/upload', { method: 'POST', body })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error ?? 'Upload thất bại.')
  return json
}

/** Dimensions are encoded in Sanity asset ids: image-<hash>-<w>x<h>-<ext>. */
const dims = (ref: string) => {
  const m = ref.match(/-(\d+)x(\d+)-\w+$/)
  return m ? { w: Number(m[1]), h: Number(m[2]) } : null
}

export function ImageManager({ value, onChange, multiple = true, label = 'Ảnh', hideNote }: Props) {
  const [progress, setProgress] = useState<string>()
  const [errors, setErrors] = useState<string[]>([])
  const [editing, setEditing] = useState<string>()
  const dndId = useId() // stable id avoids a server/client mismatch in dnd-kit's aria attributes
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return
    const list = multiple ? [...files] : [files[0]]
    const errs: string[] = []
    let next = multiple ? [...value] : []
    // Sequential uploads keep memory and bandwidth predictable on weak connections.
    for (const [i, file] of list.entries()) {
      setProgress(`Đang tải ảnh ${i + 1}/${list.length}: ${file.name}`)
      try {
        const r = await uploadImage(file)
        next = [...next, { assetRef: r.assetRef, alt: '', hotspot: { x: 0.5, y: 0.5 } }]
        onChange(next)
      } catch (e) {
        errs.push(`${file.name}: ${(e as Error).message}`)
      }
    }
    setProgress(undefined)
    setErrors(errs)
  }

  const update = (i: number, patch: Partial<ImageInput>) => onChange(value.map((img, j) => (j === i ? { ...img, ...patch } : img)))
  const move = (i: number, d: number) => {
    const j = i + d
    if (j >= 0 && j < value.length) onChange(arrayMove(value, i, j))
  }
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = value.findIndex((v) => v.assetRef === active.id)
    const to = value.findIndex((v) => v.assetRef === over.id)
    onChange(arrayMove(value, from, to))
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-sm font-medium text-ink">{label}</legend>
      <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={value.map((v) => v.assetRef)} strategy={rectSortingStrategy}>
          <ul className="flex flex-col gap-3">
            {value.map((img, i) => (
              <SortableItem key={img.assetRef} id={img.assetRef}>
                {(handle) => (
                  <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface/50 p-3.5">
                    <div className="flex flex-wrap items-start gap-3">
                      <button type="button" {...handle} aria-label={`Kéo để đổi vị trí ảnh ${i + 1}`} className="flex h-10 w-8 cursor-grab items-center justify-center rounded-md text-ink-3 hover:bg-white hover:text-ink">
                        ⋮⋮
                      </button>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imageUrl({ asset: { _ref: img.assetRef }, hotspot: img.hotspot }, { width: 160, aspect: 4 / 5 })} alt="" width={64} height={80} className="h-20 w-16 rounded-lg object-cover ring-1 ring-black/5" />
                      <div className="flex min-w-48 flex-1 flex-col gap-2">
                        {multiple && !hideNote && i === 0 && <span className="self-start rounded-md bg-ink px-2 py-0.5 text-xs font-semibold text-white">Ảnh bìa</span>}
                        {(() => {
                          const d = dims(img.assetRef)
                          return d && isLowResolution(d.w, d.h) ? (
                            <span className="text-xs font-medium text-danger">Ảnh nhỏ ({d.w}×{d.h}px), có thể bị mờ. Nên dùng ảnh cạnh dài từ 1200px.</span>
                          ) : null
                        })()}
                        {!hideNote && (
                          <label className="flex flex-col gap-1 text-xs text-ink-2">
                            Ghi chú ảnh (không bắt buộc)
                            <input value={img.alt} onChange={(e) => update(i, { alt: e.target.value })} placeholder="VD: Cận cảnh mặt khóa. Để trống sẽ dùng tên sản phẩm" className="h-10 rounded-lg border border-border-strong bg-white px-3 text-sm text-ink focus:border-ink focus:outline-none" />
                          </label>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {multiple && (
                          <>
                            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Đưa ảnh ${i + 1} lên trước`} className="h-10 w-10 rounded-lg border border-border bg-white text-sm hover:border-ink disabled:opacity-30">↑</button>
                            <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label={`Đưa ảnh ${i + 1} ra sau`} className="h-10 w-10 rounded-lg border border-border bg-white text-sm hover:border-ink disabled:opacity-30">↓</button>
                          </>
                        )}
                        <button type="button" onClick={() => setEditing(editing === img.assetRef ? undefined : img.assetRef)} aria-expanded={editing === img.assetRef} className="h-10 rounded-lg border border-border bg-white px-3 text-xs font-semibold text-ink hover:border-ink">
                          Chỉnh khung ảnh
                        </button>
                        <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="h-10 rounded-lg px-2.5 text-xs font-semibold text-danger hover:bg-danger-soft">
                          Xóa
                        </button>
                      </div>
                    </div>
                    {editing === img.assetRef && <HotspotPicker assetRef={img.assetRef} value={img.hotspot} onChange={(hotspot) => update(i, { hotspot })} />}
                  </div>
                )}
              </SortableItem>
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-dashed border-border-strong bg-surface/50 px-4 py-3 text-sm font-medium text-ink-2 transition-colors hover:border-ink hover:bg-white hover:text-ink">
        {multiple ? '+ Thêm ảnh (chọn được nhiều ảnh cùng lúc, mỗi ảnh tối đa 15MB)' : value.length ? 'Thay ảnh' : '+ Chọn ảnh tải lên'}
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} className="sr-only" disabled={Boolean(progress)} onChange={(e) => (onFiles(e.target.files), (e.target.value = ''))} />
      </label>
      {progress && <p role="status" className="text-xs font-medium text-ink-2">{progress}</p>}
      {errors.map((e) => (
        <p key={e} role="alert" className="text-xs font-medium text-danger">{e}</p>
      ))}
    </fieldset>
  )
}

function SortableItem({ id, children }: { id: string; children: (handle: Record<string, unknown>) => React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id })
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}>
      {children({ ...attributes, ...listeners })}
    </li>
  )
}
