'use client'
import { SaveToast } from './SaveToast'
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
      <Section title="Thông tin thương hiệu">
        {text('shopName', 'Tên shop *')}
        <ImageManager multiple={false} label="Logo (không bắt buộc)" value={v.logo ? [v.logo] : []} onChange={(i) => set('logo', i[0])} />
      </Section>
      <Section title="Liên hệ">
        <div className="grid gap-4 md:grid-cols-2">
          {text('hotline', 'Hotline / Zalo')}
          {text('zaloUrl', 'Link Zalo', 'Ví dụ https://zalo.me/0900000000')}
          {text('facebookUrl', 'Link Facebook')}
          {text('email', 'Email')}
        </div>
        {text('address', 'Địa chỉ')}
      </Section>
      <Section title="Gian hàng chính hãng">
        <div className="grid gap-4 md:grid-cols-2">
          {text('shopeeShopUrl', 'Link gian hàng Shopee')}
          {text('tiktokShopUrl', 'Link gian hàng TikTok Shop')}
        </div>
      </Section>
      <Section title="Bảng size thắt lưng">
        <div className="flex flex-col gap-2.5">
          {v.sizeGuide.map((r, i) => (
            <div key={i} className="flex flex-wrap gap-2">
              <input aria-label={`Vòng eo dòng ${i + 1}`} placeholder="Vòng eo, ví dụ 70–80 cm" value={r.waist} onChange={(e) => set('sizeGuide', v.sizeGuide.map((x, j) => (j === i ? { ...x, waist: e.target.value } : x)))} className={`${inputCls} !w-52`} />
              <input aria-label={`Chiều dài dòng ${i + 1}`} placeholder="Chiều dài, ví dụ 105 cm" value={r.length} onChange={(e) => set('sizeGuide', v.sizeGuide.map((x, j) => (j === i ? { ...x, length: e.target.value } : x)))} className={`${inputCls} !w-52`} />
              <button type="button" onClick={() => set('sizeGuide', v.sizeGuide.filter((_, j) => j !== i))} className="h-11 rounded-md px-2.5 text-xs font-semibold text-danger hover:bg-danger-soft">Xóa dòng</button>
            </div>
          ))}
          {save.err('sizeGuide') && <p role="alert" className="text-xs font-medium text-danger">{save.err('sizeGuide')}</p>}
          <button type="button" onClick={() => set('sizeGuide', [...v.sizeGuide, { waist: '', length: '' }])} className="h-10 self-start rounded-md border border-border-strong bg-surface px-3 text-xs font-semibold text-ink hover:border-ink">+ Thêm dòng</button>
        </div>
      </Section>
      <div className="flex items-center justify-end gap-3">
        <span role="status" className="text-sm font-medium text-ink-2">{save.pending ? 'Đang lưu…' : ''}</span>
        <SaveToast result={save.result} />
        <button type="button" disabled={save.pending} onClick={() => save.run(() => saveSettingsAction(v), () => setDirty(false))} className="btn btn-primary h-11 px-6 text-sm">
          {save.pending ? 'Đang lưu…' : 'Lưu cài đặt'}
        </button>
      </div>
    </div>
  )
}
