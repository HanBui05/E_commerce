import { describe, expect, it } from 'vitest'
import { discountPercent, formatVnd, normalizeSearch, readingMinutes, slugify, uniqueSlug } from '@/lib/format'

describe('formatVnd', () => {
  it('định dạng kiểu Việt Nam', () => {
    expect(formatVnd(890000)).toBe('890.000₫')
    expect(formatVnd(1290000)).toBe('1.290.000₫')
    expect(formatVnd(0)).toBe('0₫')
  })
})

describe('discountPercent', () => {
  it('làm tròn phần trăm giảm', () => expect(discountPercent(890000, 1090000)).toBe(18))
  it('null khi giá gạch không lớn hơn giá bán', () => expect(discountPercent(890000, 890000)).toBeNull())
  it('null khi không có giá gạch', () => {
    expect(discountPercent(890000, null)).toBeNull()
    expect(discountPercent(890000)).toBeNull()
  })
})

describe('slugify', () => {
  it('bỏ dấu tiếng Việt và ký tự đặc biệt', () => {
    expect(slugify('Thắt lưng da bò khóa kim – bản 3.0 cm')).toBe('that-lung-da-bo-khoa-kim-ban-3-0-cm')
  })
  it('đổi đ/Đ thành d', () => expect(slugify('Ví Đen đẹp')).toBe('vi-den-dep'))
  it('chuỗi chỉ có ký tự đặc biệt thành rỗng', () => expect(slugify('  !!  ')).toBe(''))
})

describe('uniqueSlug', () => {
  it('giữ nguyên khi chưa trùng', () => expect(uniqueSlug('vi-den', new Set())).toBe('vi-den'))
  it('thêm hậu tố khi trùng', () => {
    expect(uniqueSlug('vi-den', new Set(['vi-den']))).toBe('vi-den-2')
    expect(uniqueSlug('vi-den', new Set(['vi-den', 'vi-den-2']))).toBe('vi-den-3')
  })
  it('slug rỗng dùng "san-pham"', () => expect(uniqueSlug('', new Set())).toBe('san-pham'))
})

describe('readingMinutes', () => {
  it('tối thiểu 1 phút', () => expect(readingMinutes(0)).toBe(1))
  it('200 chữ/phút, làm tròn lên', () => expect(readingMinutes(450)).toBe(3))
})

describe('normalizeSearch', () => {
  it('bỏ dấu, chữ thường, gộp khoảng trắng', () => expect(normalizeSearch('  THẮT   Lưng ')).toBe('that lung'))
})
