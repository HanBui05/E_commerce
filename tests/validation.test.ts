import { describe, expect, it } from 'vitest'
import { bannerImagesInput, categoryInput, postInput, productInput, settingsInput } from '@/lib/validation'

const image = { assetRef: 'image-a-1600x2000-jpg', alt: 'Thắt lưng đen', hotspot: { x: 0.5, y: 0.4 } }

const validProduct = {
  name: 'Thắt lưng da bò khóa kim',
  slug: 'that-lung-da-bo-khoa-kim',
  sku: 'TL004',
  categoryId: 'cat-that-lung',
  price: 890000,
  compareAtPrice: 1090000,
  description: [],
  specs: [{ label: 'Bản dây', value: '3.0 cm' }],
  colors: [{ name: 'Đen', hex: '#1E1A17' }],
  sizes: ['105 cm'],
  images: [image],
  shopeeUrl: 'https://shopee.vn/a',
  tiktokUrl: '',
  visible: true,
  featured: false,
  isNew: true,
  seoTitle: '',
  seoDescription: '',
}

const validPost = {
  title: 'Cách chọn thắt lưng',
  slug: 'cach-chon-that-lung',
  excerpt: 'Tóm tắt',
  coverImage: image,
  content: [],
  relatedProductIds: ['p1'],
  publishedAt: '2026-12-16T00:00:00.000Z',
  visible: true,
  seoTitle: '',
  seoDescription: '',
}

const firstMessage = (r: { success: boolean; error?: { issues: { message: string }[] } }) => r.error?.issues[0]?.message

describe('productInput', () => {
  it('hợp lệ', () => expect(productInput.safeParse(validProduct).success).toBe(true))
  it('bật hiển thị mà không có ảnh thì bị chặn', () => {
    expect(firstMessage(productInput.safeParse({ ...validProduct, images: [] }))).toBe('Cần ít nhất 1 ảnh để hiển thị sản phẩm')
  })
  it('nháp không cần ảnh', () => {
    expect(productInput.safeParse({ ...validProduct, visible: false, images: [] }).success).toBe(true)
  })
  it('giá gạch phải lớn hơn giá bán', () => {
    expect(productInput.safeParse({ ...validProduct, compareAtPrice: 800000 }).success).toBe(false)
  })
  it('giá gạch rỗng là hợp lệ', () => {
    expect(productInput.safeParse({ ...validProduct, compareAtPrice: null }).success).toBe(true)
  })
  it('giá phải là số nguyên không âm', () => {
    expect(productInput.safeParse({ ...validProduct, price: 1.5 }).success).toBe(false)
    expect(productInput.safeParse({ ...validProduct, price: -1 }).success).toBe(false)
  })
  it('link Shopee phải đúng domain', () => {
    expect(productInput.safeParse({ ...validProduct, shopeeUrl: 'https://evil.com' }).success).toBe(false)
    expect(productInput.safeParse({ ...validProduct, shopeeUrl: 'https://vt.tiktok.com/x' }).success).toBe(false)
  })
  it('link để trống là hợp lệ', () => {
    expect(productInput.safeParse({ ...validProduct, shopeeUrl: '', tiktokUrl: '' }).success).toBe(true)
  })
  it('mã màu phải dạng #RRGGBB', () => {
    expect(productInput.safeParse({ ...validProduct, colors: [{ name: 'Đen', hex: 'red' }] }).success).toBe(false)
  })
  it('tên không được rỗng', () => {
    expect(productInput.safeParse({ ...validProduct, name: '   ' }).success).toBe(false)
  })
  it('thông số và mô tả không bắt buộc', () => {
    expect(productInput.safeParse({ ...validProduct, specs: [], description: [] }).success).toBe(true)
  })
  it('thông số gợi ý chưa điền giá trị thì bỏ qua khi lưu', () => {
    const r = productInput.parse({ ...validProduct, specs: [{ label: 'Chất liệu', value: ' ' }, { label: 'Bản dây', value: '3.5 cm' }, { label: '', value: '' }] })
    expect(r.specs).toEqual([{ label: 'Bản dây', value: '3.5 cm' }])
  })
  it('có giá trị mà thiếu tên thông số thì báo lỗi', () => {
    expect(firstMessage(productInput.safeParse({ ...validProduct, specs: [{ label: '', value: 'Da bò' }] }))).toBe('Tên thông số không được để trống')
  })
  it('hotspot nằm trong khoảng 0–1', () => {
    expect(productInput.safeParse({ ...validProduct, images: [{ ...image, hotspot: { x: 1.2, y: 0 } }] }).success).toBe(false)
  })
  it('ghi chú ảnh không bắt buộc', () => {
    expect(productInput.safeParse({ ...validProduct, images: [{ ...image, alt: '' }] }).success).toBe(true)
  })
})

describe('postInput', () => {
  it('hợp lệ', () => expect(postInput.safeParse(validPost).success).toBe(true))
  it('đăng bài phải có ảnh bìa', () => {
    expect(postInput.safeParse({ ...validPost, coverImage: undefined }).success).toBe(false)
  })
  it('nháp không cần ảnh bìa', () => {
    expect(postInput.safeParse({ ...validPost, visible: false, coverImage: undefined }).success).toBe(true)
  })
  it('tối đa 4 sản phẩm liên quan', () => {
    expect(postInput.safeParse({ ...validPost, relatedProductIds: ['a', 'b', 'c', 'd', 'e'] }).success).toBe(false)
  })
  it('tóm tắt tối đa 200 ký tự', () => {
    expect(postInput.safeParse({ ...validPost, excerpt: 'x'.repeat(201) }).success).toBe(false)
  })
})

describe('các schema khác', () => {
  it('danh mục cần tên', () => {
    expect(categoryInput.safeParse({ name: '', slug: '', description: '', visible: true }).success).toBe(false)
    expect(categoryInput.safeParse({ name: 'Ví da', slug: 'vi-da', description: '', visible: true }).success).toBe(true)
  })
  it('bảng size: chiều dài không rỗng', () => {
    const base = { shopName: 'Shop', hotline: '0900000000', zaloUrl: '', facebookUrl: '', shopeeShopUrl: '', tiktokShopUrl: '', address: '', email: '' }
    expect(settingsInput.safeParse({ ...base, sizeGuide: [{ waist: '70–80 cm', length: '' }] }).success).toBe(false)
    expect(settingsInput.safeParse({ ...base, sizeGuide: [{ waist: '70–80 cm', length: '105 cm' }] }).success).toBe(true)
  })
})

describe('bannerImagesInput', () => {
  it('chỉ cần ảnh, không cần chữ hay link; tối đa 10 ảnh', () => {
    expect(bannerImagesInput.safeParse([]).success).toBe(true)
    expect(bannerImagesInput.safeParse([image, image]).success).toBe(true)
    const r = bannerImagesInput.safeParse(Array(11).fill(image))
    expect(r.error!.issues[0].message).toBe('Tối đa 10 ảnh banner')
  })
})
