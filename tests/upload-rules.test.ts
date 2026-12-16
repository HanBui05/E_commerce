import { describe, expect, it } from 'vitest'
import { checkUpload, isLowResolution } from '@/lib/upload-rules'

describe('checkUpload', () => {
  it('từ chối HEIC với hướng dẫn', () => {
    const r = checkUpload({ type: 'image/heic', size: 1000 })
    expect(r).toEqual({ ok: false, error: 'Chỉ nhận ảnh JPG, PNG hoặc WebP. Ảnh iPhone (HEIC) hãy chuyển sang JPG trước.' })
  })
  it('từ chối ảnh quá 15MB', () => {
    expect(checkUpload({ type: 'image/jpeg', size: 15 * 1024 * 1024 + 1 })).toEqual({ ok: false, error: 'Ảnh quá lớn (tối đa 15MB).' })
  })
  it('nhận WebP 2MB', () => expect(checkUpload({ type: 'image/webp', size: 2_000_000 }).ok).toBe(true))
  it('nhận đúng 15MB', () => expect(checkUpload({ type: 'image/png', size: 15 * 1024 * 1024 }).ok).toBe(true))
})

describe('isLowResolution', () => {
  it('cạnh dài dưới 1200', () => expect(isLowResolution(1000, 800)).toBe(true))
  it('đủ lớn', () => expect(isLowResolution(1600, 2000)).toBe(false))
  it('ảnh dọc cạnh dài 1200 là đủ', () => expect(isLowResolution(900, 1200)).toBe(false))
})
