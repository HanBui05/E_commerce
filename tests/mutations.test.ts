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
