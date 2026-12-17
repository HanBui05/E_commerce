'use client'
import { useState } from 'react'
import { saveBannersAction } from '@/app/admin/(panel)/actions/site'
import { imageUrl } from '@/lib/image'
import type { ImageInput } from '@/lib/validation'
import { ImageManager } from './ImageManager'
import { SaveToast } from './SaveToast'
import { useSave } from './useSave'
import { useUnsavedWarning } from './useUnsavedWarning'

/** One box of images: they rotate at the top of the home page in this order. Nothing else to fill in. */
export function BannerManager({ images: initial }: { images: ImageInput[] }) {
  const [images, setImages] = useState(initial)
  const [dirty, setDirty] = useState(false)
  const save = useSave()
  useUnsavedWarning(dirty)

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-border bg-white p-5">
      <p className="text-sm leading-relaxed text-ink-2">
        Thêm ảnh ngang (khoảng 1920×800px), mỗi ảnh là một banner tự chạy luân phiên ở đầu trang chủ. Kéo để đổi thứ tự, bấm Xóa để bỏ. Web tự cắt bản cho điện thoại.
      </p>

      <ImageManager
        hideNote
        label="Ảnh banner"
        value={images}
        onChange={(v) => {
          setImages(v)
          setDirty(true)
        }}
      />
      {save.err('') && <p role="alert" className="text-xs font-medium text-danger">{save.err('')}</p>}

      {images.length > 0 && (
        <div className="rounded-lg bg-surface/60 p-4">
          <p className="mb-2.5 text-xs font-medium text-ink-2">Trên điện thoại sẽ trông như này. Cắt lệch thì bấm “Chỉnh khung ảnh” ở ảnh đó và chọn chỗ quan trọng nhất.</p>
          <div className="flex flex-wrap gap-3">
            {images.map((img, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- small admin preview from the Sanity CDN
              <img
                key={img.assetRef + i}
                src={imageUrl({ asset: { _ref: img.assetRef }, hotspot: img.hotspot }, { width: 240, aspect: 3 / 4 })}
                alt={`Banner ${i + 1} trên điện thoại`}
                className="h-28 w-[84px] rounded-md object-cover ring-1 ring-black/10"
              />
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-end border-t border-border pt-4">
        <button
          type="button"
          disabled={save.pending}
          onClick={() => save.run(() => saveBannersAction(images), () => setDirty(false))}
          className="btn btn-primary h-11 px-6 text-sm"
        >
          {save.pending ? 'Đang lưu…' : 'Lưu banner'}
        </button>
      </div>
      <SaveToast result={save.result} />
    </div>
  )
}
