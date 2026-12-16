'use client'
import { useState } from 'react'
import { saveSettingsAction } from '@/app/admin/(panel)/actions/site'
import type { SettingsInput } from '@/lib/validation'
import { Field, Section, inputCls } from './fields'
import { ImageManager } from './ImageManager'
import { useSave } from './useSave'
import { useUnsavedWarning } from './useUnsavedWarning'

export function SettingsForm({ initial }: { initial: SettingsInput }) {
  const [v, setV] = useState(initial)
  const [dirty, setDirty] = useState(false)
  const save = useSave()
  useUnsavedWarning(dirty)
  const set = <K extends keyof SettingsInput>(k: K, val: SettingsInput[K]) => (setV((p) => ({ ...p, [k]: val })), setDirty(true))
  const text = (k: 'shopName' | 'hotline' | 'zaloUrl' | 'facebookUrl' | 'shopeeShopUrl' | 'tiktokShopUrl' | 'address' | 'email', label: string, hint?: string) => (
    <Field label={label} hint={hint} error={save.err(k)}>
      <input value={v[k]} onChange={(e) => set(k, e.target.value)} className={inputCls} />
    </Field>
  )
  return (
    <div className="flex flex-col gap-5">
      <Section title="Shop">
        {text('shopName', 'Tên shop *')}
        <ImageManager multiple={false} label="Logo (không bắt buộc)" value={v.logo ? [v.logo] : []} onChange={(i) => set('logo', i[0])} />
      </Section>
      <Section title="Liên hệ">
        <div className="grid gap-3 md:grid-cols-2">
          {text('hotline', 'Hotline / Zalo')}
          {text('zaloUrl', 'Link Zalo', 'Ví dụ https://zalo.me/0900000000')}
          {text('facebookUrl', 'Link Facebook')}
          {text('email', 'Email')}
        </div>
        {text('address', 'Địa chỉ')}
      </Section>
      <Section title="Gian hàng">
        {text('shopeeShopUrl', 'Link gian hàng Shopee')}
        {text('tiktokShopUrl', 'Link gian hàng TikTok Shop')}
      </Section>
      <Section title="Bảng size thắt lưng">
        {v.sizeGuide.map((r, i) => (
          <div key={i} className="flex flex-wrap gap-2">
            <input aria-label={`Vòng eo dòng ${i + 1}`} placeholder="Vòng eo, ví dụ 70–80 cm" value={r.waist} onChange={(e) => set('sizeGuide', v.sizeGuide.map((x, j) => (j === i ? { ...x, waist: e.target.value } : x)))} className={`${inputCls} w-52`} />
            <input aria-label={`Chiều dài dòng ${i + 1}`} placeholder="Chiều dài, ví dụ 105 cm" value={r.length} onChange={(e) => set('sizeGuide', v.sizeGuide.map((x, j) => (j === i ? { ...x, length: e.target.value } : x)))} className={`${inputCls} w-52`} />
            <button type="button" onClick={() => set('sizeGuide', v.sizeGuide.filter((_, j) => j !== i))} className="h-11 px-2 text-sm text-oxblood underline">Xóa dòng</button>
          </div>
        ))}
        {save.err('sizeGuide') && <p role="alert" className="text-xs text-oxblood">{save.err('sizeGuide')}</p>}
        <button type="button" onClick={() => set('sizeGuide', [...v.sizeGuide, { waist: '', length: '' }])} className="h-11 self-start text-sm underline">+ Thêm dòng</button>
      </Section>
      <div className="flex items-center justify-end gap-3">
        <span role="status" className="text-sm">{save.message}</span>
        <button type="button" disabled={save.pending} onClick={() => save.run(() => saveSettingsAction(v), () => setDirty(false))} className="btn btn-dark">Lưu</button>
      </div>
    </div>
  )
}
