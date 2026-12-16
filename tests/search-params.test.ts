import { describe, expect, it } from 'vitest'
import { parseCatalogParams } from '@/lib/search-params'

describe('parseCatalogParams', () => {
  it('đọc khoảng giá, sắp xếp, trang', () => {
    expect(parseCatalogParams({ gia: '500-1000', sap_xep: 'gia-tang', trang: '2' })).toEqual({ minPrice: 500000, maxPrice: 1000000, sort: 'price-asc', page: 2 })
  })
  it('tham số sai thì bỏ qua', () => {
    expect(parseCatalogParams({ gia: 'bậy', trang: '-3', sap_xep: 'x' })).toEqual({ sort: 'featured', page: 1 })
  })
  it('màu chuẩn hóa chữ hoa, màu sai bỏ qua', () => {
    expect(parseCatalogParams({ mau: '#1e1a17' }).color).toBe('#1E1A17')
    expect(parseCatalogParams({ mau: 'đỏ' }).color).toBeUndefined()
  })
  it('khoảng mở hai đầu', () => {
    expect(parseCatalogParams({ gia: 'duoi-500' })).toMatchObject({ maxPrice: 499999 })
    expect(parseCatalogParams({ gia: 'tren-2000' })).toMatchObject({ minPrice: 2000000 })
  })
  it('tham số lặp lấy giá trị đầu', () => {
    expect(parseCatalogParams({ trang: ['3', '4'] }).page).toBe(3)
  })
})
