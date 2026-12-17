import { parse } from 'groq-js'
import { describe, expect, it } from 'vitest'
import {
  POST_BY_SLUG,
  PRODUCT_BY_SLUG,
  RELATED,
  SEARCHABLE_PRODUCTS,
  buildProductListQuery,
  filterProductsInMemory,
} from '@/lib/sanity/queries'
import type { ProductCard } from '@/lib/sanity/types'

describe('buildProductListQuery', () => {
  it('ghép bộ lọc qua params, không nối chuỗi giá trị', () => {
    const { query, params } = buildProductListQuery({ category: 'that-lung', minPrice: 500000, color: '#1E1A17', sort: 'price-asc' })
    expect(query).toContain('visible == true')
    expect(query).toContain('category->slug.current == $category')
    expect(query).toContain('price >= $minPrice')
    expect(query).toContain('$color in colors[].hex')
    expect(query).toMatch(/order\(price asc\)/)
    expect(query).not.toContain('that-lung')
    expect(params).toEqual({ category: 'that-lung', minPrice: 500000, color: '#1E1A17' })
  })
  it('mặc định sắp theo nổi bật', () => {
    expect(buildProductListQuery({}).query).toMatch(/order\(featured desc, sortOrder asc, _createdAt desc\)/)
    expect(buildProductListQuery({}).params).toEqual({})
  })
  it('có maxPrice', () => {
    const { query, params } = buildProductListQuery({ maxPrice: 1000000, sort: 'newest' })
    expect(query).toContain('price <= $maxPrice')
    expect(query).toMatch(/order\(_createdAt desc\)/)
    expect(params).toEqual({ maxPrice: 1000000 })
  })
})

describe('truy vấn cố định chỉ lấy dữ liệu đang hiển thị', () => {
  it.each([
    ['PRODUCT_BY_SLUG', PRODUCT_BY_SLUG],
    ['RELATED', RELATED],
    ['POST_BY_SLUG', POST_BY_SLUG],
    ['SEARCHABLE_PRODUCTS', SEARCHABLE_PRODUCTS],
  ])('%s', (_, q) => expect(q).toContain('visible == true'))
  it.each([
    ['PRODUCT_BY_SLUG', PRODUCT_BY_SLUG],
    ['RELATED', RELATED],
    ['POST_BY_SLUG', POST_BY_SLUG],
    ['SEARCHABLE_PRODUCTS', SEARCHABLE_PRODUCTS],
  ])('%s đúng cú pháp GROQ', (_, q) => expect(() => parse(q, { params: { limit: 4, slug: 's', productId: 'p', categoryId: 'c' } })).not.toThrow())
  it('sản phẩm liên quan trong bài blog lọc sản phẩm ẩn', () => {
    expect(POST_BY_SLUG).toContain("relatedProducts[@->visible == true]->")
  })
})

describe('filterProductsInMemory', () => {
  const list = [
    { name: 'Thắt lưng da', sku: 'TL004' },
    { name: 'Ví da', sku: 'VD1' },
  ] as ProductCard[]
  it('tìm không dấu theo tên', () => expect(filterProductsInMemory(list, 'that lung')).toHaveLength(1))
  it('tìm theo mã, không phân biệt hoa thường', () => expect(filterProductsInMemory(list, 'tl004')).toHaveLength(1))
  it('từ khóa rỗng trả về rỗng', () => expect(filterProductsInMemory(list, '  ')).toEqual([]))
  it('khớp mọi từ', () => expect(filterProductsInMemory(list, 'da vi')).toHaveLength(1))
})
