import { describe, expect, it } from 'vitest'
import { parseCatalogParams } from '@/lib/search-params'

describe('parseCatalogParams', () => {
  it('đọc sắp xếp, trang', () => {
    expect(parseCatalogParams({ sap_xep: 'gia-tang', trang: '2' })).toEqual({ sort: 'price-asc', page: 2 })
  })
  it('tham số sai thì bỏ qua', () => {
    expect(parseCatalogParams({ trang: '-3', sap_xep: 'x' })).toEqual({ sort: 'featured', page: 1 })
  })
  it('tham số lặp lấy giá trị đầu', () => {
    expect(parseCatalogParams({ trang: ['3', '4'] }).page).toBe(3)
  })
})
