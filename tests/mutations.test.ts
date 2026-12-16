/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from 'vitest'
import { setProductVisible } from '@/lib/sanity/mutations'
import { ValidationError } from '@/lib/errors'
import { fakeClient } from './fake-client'

describe('setProductVisible', () => {
  it('chặn bật hiển thị khi chưa có ảnh', async () => {
    const { client, calls } = fakeClient({ fetch: () => 0 })
    await expect(setProductVisible('p1', true, { client })).rejects.toBeInstanceOf(ValidationError)
    await expect(setProductVisible('p1', true, { client })).rejects.toThrow('Cần ít nhất 1 ảnh để hiển thị sản phẩm')
    expect(calls.some((c) => c.op === 'commit')).toBe(false)
  })
  it('bật hiển thị khi có ảnh', async () => {
    const { client, calls } = fakeClient({ fetch: () => 2 })
    const r = await setProductVisible('p1', true, { client })
    expect(calls).toContainEqual({ op: 'set', id: 'p1', args: { visible: true } })
    expect(r.slug).toBe('slug-p1')
  })
  it('tắt hiển thị không cần kiểm tra ảnh', async () => {
    const { client } = fakeClient({ fetch: () => 0 })
    await expect(setProductVisible('p1', false, { client })).resolves.toBeTruthy()
  })
})

describe('deleteProduct', () => {
  it('gỡ sản phẩm khỏi bài viết rồi xóa trong một transaction', async () => {
    const { client, calls } = fakeClient({ fetch: () => ['post-1'] })
    const { deleteProduct } = await import('@/lib/sanity/mutations')
    await deleteProduct('product-a', { client })
    expect(calls).toEqual([
      { op: 'tx.unset', id: 'post-1', args: ['relatedProducts[_ref == "product-a"]'] },
      { op: 'tx.delete', id: 'product-a' },
      { op: 'tx.commit' },
    ])
  })
})

describe('saveProduct', async () => {
  const { saveProduct } = await import('@/lib/sanity/mutations')
  const { ConflictError } = await import('@/lib/errors')
  const valid = {
    name: 'Thắt lưng', slug: '', sku: 'TL1', categoryId: 'cat-1', price: 890000, compareAtPrice: null, description: [],
    specs: [{ label: 'Bản', value: '3 cm' }], colors: [{ name: 'Đen', hex: '#1e1a17' }], sizes: ['105 cm'],
    images: [{ assetRef: 'image-a-1600x2000-jpg', alt: 'a', hotspot: { x: 0.4, y: 0.6 } }],
    shopeeUrl: '', tiktokUrl: '', visible: true, featured: false, isNew: false, seoTitle: '', seoDescription: '',
  }

  it('lưu từ tab cũ (revision lệch) báo xung đột', async () => {
    const err = Object.assign(new Error('Document has unexpected revision ID'), { statusCode: 409 })
    const { client } = fakeClient({ fetch: () => ({ taken: [], oldSlug: 'a' }), commitError: err })
    await expect(saveProduct(valid, { id: 'p1', rev: 'old' }, { client })).rejects.toBeInstanceOf(ConflictError)
  })
  it('sửa gửi kèm ifRevisionId', async () => {
    const { client, calls } = fakeClient({ fetch: () => ({ taken: [], oldSlug: 'cu' }) })
    const r = await saveProduct({ ...valid, slug: 'moi' }, { id: 'p1', rev: 'r1' }, { client })
    expect(calls).toContainEqual({ op: 'ifRevisionId', id: 'p1', args: 'r1' })
    expect(r).toMatchObject({ id: 'p1', rev: 'new-rev', slug: 'moi', oldSlug: 'cu' })
  })
  it('tên khác nhau nhưng cùng slug thì thêm -2', async () => {
    const { client } = fakeClient({ fetch: () => ({ taken: ['vi-den'], oldSlug: null }) })
    const r = await saveProduct({ ...valid, name: 'Ví Đen', slug: '' }, {}, { client })
    expect(r.slug).toBe('vi-den-2')
  })
  it('bật hiển thị mà không có ảnh thì chặn', async () => {
    const { client, calls } = fakeClient({ fetch: () => ({ taken: [], oldSlug: null }) })
    await expect(saveProduct({ ...valid, images: [] }, {}, { client })).rejects.toThrow('Cần ít nhất 1 ảnh')
    expect(calls).toEqual([])
  })
  it('lưu đúng dạng Sanity: tham chiếu danh mục, _key, mã màu viết hoa, hotspot', async () => {
    const { client, calls } = fakeClient({ fetch: () => ({ taken: [], oldSlug: null }) })
    await saveProduct(valid, {}, { client })
    const doc = calls.find((c) => c.op === 'create')!.args as Record<string, any>
    expect(doc._type).toBe('product')
    expect(doc.category).toEqual({ _type: 'reference', _ref: 'cat-1' })
    expect(doc.slug).toEqual({ _type: 'slug', current: 'that-lung' })
    expect(doc.colors[0]).toMatchObject({ name: 'Đen', hex: '#1E1A17' })
    expect(doc.colors[0]._key).toBeTruthy()
    expect(doc.images[0]).toMatchObject({ _type: 'image', asset: { _type: 'reference', _ref: 'image-a-1600x2000-jpg' }, alt: 'a', hotspot: { x: 0.4, y: 0.6 } })
  })
})

describe('danh mục, banner, thông tin', async () => {
  const m = await import('@/lib/sanity/mutations')
  it('không xóa danh mục còn sản phẩm', async () => {
    const { client, calls } = fakeClient({ fetch: () => 2 })
    await expect(m.deleteCategory('cat-1', { client })).rejects.toThrow('còn 2 sản phẩm')
    expect(calls).toEqual([])
  })
  it('xóa danh mục trống', async () => {
    const { client, calls } = fakeClient({ fetch: () => 0 })
    await m.deleteCategory('cat-1', { client })
    expect(calls).toContainEqual({ op: 'delete', id: 'cat-1' })
  })
  it('reorder ghi sortOrder theo thứ tự trong một transaction', async () => {
    const { client, calls } = fakeClient()
    await m.reorder('banner', ['b', 'a'], { client })
    expect(calls).toEqual([
      { op: 'tx.set', id: 'b', args: { sortOrder: 0 } },
      { op: 'tx.set', id: 'a', args: { sortOrder: 1 } },
      { op: 'tx.commit' },
    ])
  })
  it('thông tin shop ghi vào document cố định siteSettings', async () => {
    const { client, calls } = fakeClient()
    await m.saveSettings(
      { shopName: 'Shop', hotline: '0900', zaloUrl: '', facebookUrl: '', shopeeShopUrl: '', tiktokShopUrl: '', address: '', email: '', sizeGuide: [{ waist: '70', length: '105' }] },
      { client },
    )
    const doc = calls.find((c) => c.op === 'createOrReplace')!.args as any
    expect(doc._id).toBe('siteSettings')
    expect(doc._type).toBe('siteSettings')
    expect(doc.sizeGuide[0]._key).toBeTruthy()
  })
  it('danh mục trùng slug thì thêm -2', async () => {
    const { client } = fakeClient({ fetch: () => ({ taken: ['vi-da'], oldSlug: null }) })
    const r = await m.saveCategory({ name: 'Ví da', slug: '', description: '', visible: true }, {}, { client })
    expect(r.slug).toBe('vi-da-2')
  })
})

describe('bài blog', async () => {
  const m = await import('@/lib/sanity/mutations')
  const { ConflictError } = await import('@/lib/errors')
  const post = {
    title: 'Cách chọn thắt lưng', slug: '', excerpt: '', content: [], relatedProductIds: ['p1'],
    publishedAt: '2026-12-16T00:00:00.000Z', visible: false, seoTitle: '', seoDescription: '',
  }
  it('lưu từ bản cũ (409) báo xung đột', async () => {
    const err = Object.assign(new Error('rev'), { statusCode: 409 })
    const { client } = fakeClient({ fetch: () => ({ taken: [], oldSlug: 'a' }), commitError: err })
    await expect(m.savePost(post, { id: 'post-1', rev: 'old' }, { client })).rejects.toBeInstanceOf(ConflictError)
  })
  it('slug trùng thì thêm -2, sản phẩm liên quan lưu dạng tham chiếu', async () => {
    const { client, calls } = fakeClient({ fetch: () => ({ taken: ['cach-chon-that-lung'], oldSlug: null }) })
    const r = await m.savePost(post, {}, { client })
    expect(r.slug).toBe('cach-chon-that-lung-2')
    const doc = calls.find((c) => c.op === 'create')!.args as any
    expect(doc.relatedProducts).toEqual([expect.objectContaining({ _type: 'reference', _ref: 'p1' })])
  })
  it('không đăng bài chưa có ảnh bìa', async () => {
    const { client, calls } = fakeClient({ fetch: () => false })
    await expect(m.setPostVisible('post-1', true, { client })).rejects.toThrow('Cần ảnh bìa để đăng bài')
    expect(calls).toEqual([])
  })
  it('ẩn bài thì không cần ảnh bìa', async () => {
    const { client, calls } = fakeClient({ fetch: () => false })
    expect(await m.setPostVisible('post-1', false, { client })).toEqual({ slug: 'slug-post-1' })
    expect(calls).toContainEqual({ op: 'set', id: 'post-1', args: { visible: false } })
  })
})
