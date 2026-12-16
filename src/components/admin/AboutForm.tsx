'use client'
import { useState } from 'react'
import { saveAboutAction } from '@/app/admin/(panel)/actions/site'
import type { AboutInput } from '@/lib/validation'
import { Field, inputCls } from './fields'
import { ImageManager } from './ImageManager'
import { RichTextEditor } from './RichTextEditor'
import { useSave } from './useSave'
import { useUnsavedWarning } from './useUnsavedWarning'

export function AboutForm({ initial }: { initial: AboutInput }) {
  const [v, setV] = useState(initial)
  const [dirty, setDirty] = useState(false)
  const save = useSave()
  useUnsavedWarning(dirty)
  const set = (p: Partial<AboutInput>) => (setV((x) => ({ ...x, ...p })), setDirty(true))
  return (
    <div className="flex flex-col gap-5">
      <Field label="Tiêu đề *" error={save.err('title')}>
        <input value={v.title} onChange={(e) => set({ title: e.target.value })} className={inputCls} />
      </Field>
      <ImageManager multiple={false} label="Ảnh đầu trang (không bắt buộc)" value={v.image ? [v.image] : []} onChange={(i) => set({ image: i[0] })} />
      <RichTextEditor label="Nội dung trang giới thiệu" allowImages value={v.content} onChange={(content) => set({ content })} />
      <div className="flex items-center justify-end gap-3">
        <span role="status" className="text-sm">{save.message}</span>
        <button type="button" disabled={save.pending} onClick={() => save.run(() => saveAboutAction(v), () => setDirty(false))} className="btn btn-dark">Lưu</button>
      </div>
    </div>
  )
}
