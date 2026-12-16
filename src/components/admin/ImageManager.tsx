'use client'
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useId, useState } from 'react'
import { imageUrl } from '@/lib/image'
import { checkUpload, isLowResolution } from '@/lib/upload-rules'
import type { ImageInput } from '@/lib/validation'
import { HotspotPicker } from './HotspotPicker'

type Props = { value: ImageInput[]; onChange: (v: ImageInput[]) => void; multiple?: boolean; label?: string }

export async function uploadImage(file: File): Promise<{ assetRef: string; width: number; height: number }> {
  const check = checkUpload(file)
  if (!check.ok) throw new Error(check.error)
  const body = new FormData()
  body.append('file', file)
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

export function ImageManager({ value, onChange, multiple = true, label = 'Ảnh' }: Props) {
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
      <legend className="mb-2 text-sm font-semibold">{label}</legend>
      <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={value.map((v) => v.assetRef)} strategy={rectSortingStrategy}>
          <ul className="flex flex-col gap-3">
            {value.map((img, i) => (
              <SortableItem key={img.assetRef} id={img.assetRef}>
                {(handle) => (
                  <div className="flex flex-col gap-3 border border-ink/15 bg-white p-3">
                    <div className="flex flex-wrap items-start gap-3">
                      <button type="button" {...handle} aria-label={`Kéo để đổi vị trí ảnh ${i + 1}`} className="flex h-11 w-8 cursor-grab items-center justify-center text-ink-2">
                        ⋮⋮
                      </button>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imageUrl({ asset: { _ref: img.assetRef }, hotspot: img.hotspot }, { width: 160, aspect: 4 / 5 })} alt="" width={64} height={80} className="h-20 w-16 object-cover" />
                      <div className="flex min-w-48 flex-1 flex-col gap-2">
                        {multiple && i === 0 && <span className="self-start bg-ink px-2 py-0.5 text-xs text-white">Ảnh đại diện</span>}
                        {(() => {
                          const d = dims(img.assetRef)
                          return d && isLowResolution(d.w, d.h) ? (
                            <span className="text-xs text-oxblood">Ảnh nhỏ ({d.w}×{d.h}px), có thể bị mờ. Nên dùng ảnh cạnh dài từ 1200px.</span>
                          ) : null
                        })()}
                        <label className="flex flex-col gap-1 text-xs">
                          Mô tả ảnh (alt) – ghi ngắn những gì trong ảnh
                          <input value={img.alt} onChange={(e) => update(i, { alt: e.target.value })} className="h-10 border border-ink/20 px-2 text-sm" />
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {multiple && (
                          <>
                            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Đưa ảnh ${i + 1} lên trước`} className="h-11 w-11 border border-ink/20 disabled:opacity-30">↑</button>
                            <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label={`Đưa ảnh ${i + 1} ra sau`} className="h-11 w-11 border border-ink/20 disabled:opacity-30">↓</button>
                          </>
                        )}
                        <button type="button" onClick={() => setEditing(editing === img.assetRef ? undefined : img.assetRef)} aria-expanded={editing === img.assetRef} className="h-11 border border-ink/20 px-3 text-sm">
                          Trọng tâm
                        </button>
                        <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="h-11 px-3 text-sm text-oxblood underline">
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
      <label className="flex min-h-11 cursor-pointer items-center justify-center border border-dashed border-ink/40 bg-white px-4 py-3 text-sm">
        {multiple ? '+ Thêm ảnh (JPG, PNG, WebP, tối đa 15MB)' : value.length ? 'Thay ảnh' : '+ Chọn ảnh'}
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} className="sr-only" disabled={Boolean(progress)} onChange={(e) => (onFiles(e.target.files), (e.target.value = ''))} />
      </label>
      {progress && <p role="status" className="text-sm">{progress}</p>}
      {errors.map((e) => (
        <p key={e} role="alert" className="text-sm text-oxblood">{e}</p>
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
