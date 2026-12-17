import { describe, expect, it } from 'vitest'
import { SPEC_PRESETS, emptyProduct, productFormValues } from '@/lib/admin-forms'

describe('thông số gợi ý trong form sản phẩm', () => {
  it('sản phẩm mới có sẵn vài tên thông số, giá trị để trống', () => {
    expect(emptyProduct.specs).toEqual(SPEC_PRESETS)
    expect(SPEC_PRESETS.length).toBeGreaterThanOrEqual(2)
    expect(SPEC_PRESETS.every((s) => s.label && s.value === '')).toBe(true)
  })
  it('sản phẩm cũ chưa có thông số cũng hiện gợi ý', () => {
    expect(productFormValues({ specs: null } as never).specs).toEqual(SPEC_PRESETS)
  })
  it('sản phẩm đã có thông số giữ nguyên', () => {
    expect(productFormValues({ specs: [{ _key: 'a', label: 'Khóa', value: 'Kim' }] } as never).specs).toEqual([{ label: 'Khóa', value: 'Kim' }])
  })
})
