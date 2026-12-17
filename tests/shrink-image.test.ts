import { describe, expect, it } from 'vitest'
import { shrinkImage, shrinkPlan } from '@/lib/shrink-image'

const MB = 1024 * 1024

describe('shrinkPlan', () => {
  it('giữ nguyên ảnh đã nhỏ cả về pixel lẫn dung lượng', () => {
    expect(shrinkPlan(1600, 2000, 1.5 * MB, 'image/jpeg')).toBeNull()
  })

  it('ảnh điện thoại 4000×5000 thu về cạnh dài 2560, giữ tỉ lệ, xuất JPEG', () => {
    expect(shrinkPlan(4000, 5000, 8 * MB, 'image/jpeg')).toEqual({ width: 2048, height: 2560, type: 'image/jpeg', quality: 0.88 })
  })

  it('ảnh ít pixel nhưng nặng vẫn được nén lại, không đổi kích thước', () => {
    expect(shrinkPlan(2000, 2000, 6 * MB, 'image/jpeg')).toEqual({ width: 2000, height: 2000, type: 'image/jpeg', quality: 0.88 })
  })

  it('PNG giữ là PNG để không mất nền trong suốt', () => {
    expect(shrinkPlan(3000, 3000, 9 * MB, 'image/png')).toMatchObject({ width: 2560, height: 2560, type: 'image/png' })
  })

  it('WebP xuất JPEG (Safari không ghi được WebP)', () => {
    expect(shrinkPlan(3000, 1500, 3 * MB, 'image/webp')).toMatchObject({ width: 2560, height: 1280, type: 'image/jpeg' })
  })
})

describe('shrinkImage', () => {
  it('trả lại file gốc khi trình duyệt không đọc được ảnh', async () => {
    const file = new File([new Uint8Array(10)], 'a.jpg', { type: 'image/jpeg' })
    expect(await shrinkImage(file)).toBe(file)
  })
})
