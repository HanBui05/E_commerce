// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { fillVariantSkus, priceRange, syncVariants, variantSku } from '@/lib/variants'

describe('bảng phân loại', () => {
  it('tạo đủ mọi tổ hợp màu × size, mặc định còn bán và theo giá bán', () => {
    expect(syncVariants(['Đen', 'Nâu'], ['105 cm', '110 cm'], [])).toEqual([
      { color: 'Đen', size: '105 cm', sku: '', available: true },
      { color: 'Đen', size: '110 cm', sku: '', available: true },
      { color: 'Nâu', size: '105 cm', sku: '', available: true },
      { color: 'Nâu', size: '110 cm', sku: '', available: true },
    ])
  })
  it('giữ giá, mã, trạng thái đã nhập; bỏ tổ hợp không còn màu/size', () => {
    const old = [
      { color: 'Nâu', size: '110 cm', sku: 'X1', price: 490000, available: false },
      { color: 'Xám', size: '110 cm', sku: 'X2', available: true },
    ]
    expect(syncVariants(['Nâu'], ['110 cm'], old)).toEqual([{ color: 'Nâu', size: '110 cm', sku: 'X1', price: 490000, available: false }])
  })
  it('chỉ có màu hoặc chỉ có size vẫn tạo được; không có gì thì không có bảng', () => {
    expect(syncVariants(['Đen'], [], []).map((v) => [v.color, v.size])).toEqual([['Đen', '']])
    expect(syncVariants([], ['105 cm'], []).map((v) => [v.color, v.size])).toEqual([['', '105 cm']])
    expect(syncVariants([], [], [])).toEqual([])
  })
  it('mã phân loại: mã sản phẩm + màu không dấu + số đo', () => {
    expect(variantSku('SP-TL-01', 'Nâu bò', '105 cm')).toBe('SP-TL-01-NAUBO-105')
    expect(variantSku('SP-TL-01', 'Đen', '')).toBe('SP-TL-01-DEN')
    expect(fillVariantSkus('SP-TL-01', [{ color: 'Đen', size: '110 cm', sku: '', available: true }, { color: 'Đen', size: '115 cm', sku: 'RIENG', available: true }]).map((v) => v.sku)).toEqual(['SP-TL-01-DEN-110', 'RIENG'])
  })
  it('khoảng giá chỉ tính phân loại còn bán; ô giá trống = giá bán', () => {
    expect(priceRange(450000, [])).toEqual({ min: 450000, max: 450000 })
    expect(priceRange(450000, [{ price: 490000 }, { price: null }, { price: 990000, available: false }])).toEqual({ min: 450000, max: 490000 })
  })
})

describe('giá trên thẻ sản phẩm', async () => {
  const { render, cleanup } = await import('@testing-library/react')
  const { ProductCard } = await import('@/components/site/ProductCard')
  it('các phân loại khác giá thì hiện "từ" giá thấp nhất', () => {
    const { container } = render(<ProductCard sizes="300px" product={{ _id: 'a', name: 'TL', slug: 'tl', price: 450000, variants: [{ price: 490000 }, { available: true }] }} />)
    expect(container.textContent).toMatch(/từ\s*450\.000/)
    cleanup()
  })
})
