import { expect, it } from 'vitest'
import { parentPath } from '@/components/BackButton'

it('không có trang trước thì về trang cha', () => {
  expect(parentPath('/san-pham/that-lung-da')).toBe('/san-pham')
  expect(parentPath('/blog/bai-1/')).toBe('/blog')
  expect(parentPath('/gioi-thieu')).toBe('/')
})

it('thư mục không có trang riêng thì về trang danh sách', () => {
  expect(parentPath('/admin/san-pham/abc')).toBe('/admin')
  expect(parentPath('/danh-muc/that-lung')).toBe('/san-pham')
})
