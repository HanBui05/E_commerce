import { describe, expect, it } from 'vitest'
import { applyFilters, colorFamilies, facetCounts, parseFilters } from '@/lib/catalog-filter'

type P = Parameters<typeof applyFilters>[0][number]
const p = (name: string, price: number, colors: [string, string][], sizes: string[] = [], variants?: P['variants']): P =>
  ({ _id: name, name, slug: name, price, colors: colors.map(([n, hex]) => ({ name: n, hex })), sizes, variants }) as P

const list = [
  p('a', 420000, [['Đen', '#1E1A17'], ['Nâu bò', '#6B4426']], ['105 cm', '120 cm'], [
    { color: 'Đen', size: '105 cm', price: 420000, available: true },
    { color: 'Đen', size: '120 cm', price: 420000, available: false },
    { color: 'Nâu bò', size: '105 cm', price: 420000, available: true },
    { color: 'Nâu bò', size: '120 cm', price: 420000, available: false },
  ]),
  p('b', 750000, [['Đen – Nâu', '#2B2622']], ['110 cm']),
  p('c', 250000, [['Xanh rêu', '#3F4A35'], ['Nâu nhạt', '#8B6A4E']], ['Ví đứng'], [
    { color: 'Xanh rêu', size: 'Ví đứng', price: 250000, available: true },
    { color: 'Nâu nhạt', size: 'Ví đứng', price: 290000, available: true },
  ]),
  p('d', 590000, [['Xám than', '#3D3A38']]),
]

describe('nhóm màu', () => {
  it('theo tên màu, kể cả màu ghép', () => {
    expect(colorFamilies({ name: 'Nâu bò', hex: '#6B4426' })).toEqual(['nau'])
    expect(colorFamilies({ name: 'Xanh navy', hex: '#1F2A44' })).toEqual(['xanh'])
    expect(colorFamilies({ name: 'Đen – Nâu', hex: '#2B2622' })).toEqual(['den', 'nau'])
  })
  it('tên lạ thì đoán theo mã màu', () => {
    expect(colorFamilies({ name: 'Cognac', hex: '#9A5B2E' })).toEqual(['nau'])
    expect(colorFamilies({ name: 'Mực', hex: '#111111' })).toEqual(['den'])
    expect(colorFamilies({ name: 'Sữa', hex: '#F4EFE6' })).toEqual(['trang'])
  })
})

describe('lọc', () => {
  it('nhiều màu = sản phẩm có ít nhất một màu trong nhóm đã chọn', () => {
    expect(applyFilters(list, parseFilters({ mau: 'xanh,xam' })).map((x) => x._id)).toEqual(['c', 'd'])
    expect(applyFilters(list, parseFilters({ mau: 'nau' })).map((x) => x._id)).toEqual(['a', 'b', 'c'])
  })
  it('giá: tính theo giá của các phân loại còn bán', () => {
    expect(applyFilters(list, parseFilters({ gia: '300-500' })).map((x) => x._id)).toEqual(['a'])
    // c costs 250k–290k: still "dưới 300k"
    expect(applyFilters(list, parseFilters({ gia: 'duoi-300' })).map((x) => x._id)).toEqual(['c'])
  })
  it('size: chỉ tính size còn hàng', () => {
    expect(applyFilters(list, parseFilters({ size: '120 cm' })).map((x) => x._id)).toEqual([])
    expect(applyFilters(list, parseFilters({ size: '105 cm,110 cm' })).map((x) => x._id)).toEqual(['a', 'b'])
  })
  it('màu + size: phải cùng một phân loại còn hàng', () => {
    expect(applyFilters(list, parseFilters({ mau: 'nau', size: 'Ví đứng' })).map((x) => x._id)).toEqual(['c'])
  })
  it('tham số bậy thì bỏ qua', () => {
    expect(parseFilters({ mau: 'tim,<x>', gia: 'abc', size: '' })).toEqual({ mau: [], size: [] })
  })
})

describe('đếm số sản phẩm cho từng lựa chọn', () => {
  it('ẩn lựa chọn không có sản phẩm, số đếm tính theo các bộ lọc khác đang chọn', () => {
    const f = facetCounts(list, parseFilters({ gia: 'duoi-300' }))
    expect(f.colors.map((c) => [c.value, c.count])).toEqual([['nau', 1], ['xanh', 1]])
    // Price counts ignore the price filter itself so the shopper can switch range.
    expect(f.prices.map((r) => [r.value, r.count])).toEqual([['duoi-300', 1], ['300-500', 1], ['500-700', 1], ['700-1000', 1]])
    expect(f.sizes.map((s) => s.value)).toEqual(['Ví đứng'])
  })
})
