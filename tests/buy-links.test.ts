import { describe, expect, it } from 'vitest'
import { buyLinks } from '@/lib/buy-links'

describe('buyLinks', () => {
  it('chỉ có Shopee', () => {
    expect(buyLinks({ shopeeUrl: 'https://shopee.vn/a', tiktokUrl: '' })).toEqual([
      { platform: 'shopee', url: 'https://shopee.vn/a', label: 'Mua trên Shopee' },
    ])
  })
  it('dữ liệu cũ sai vẫn không hiện link', () => {
    expect(buyLinks({ shopeeUrl: 'https://evil.com', tiktokUrl: null })).toEqual([])
  })
  it('Shopee đứng trước TikTok', () => {
    expect(buyLinks({ shopeeUrl: 'https://shopee.vn/a', tiktokUrl: 'https://vt.tiktok.com/x' }).map((l) => l.label)).toEqual([
      'Mua trên Shopee',
      'Mua trên TikTok Shop',
    ])
  })
})

describe('zaloFromPhone', async () => {
  const { zaloFromPhone } = await import('@/lib/buy-links')
  it('số điện thoại Việt Nam thành link Zalo', () => {
    expect(zaloFromPhone('0901 234 567')).toBe('https://zalo.me/0901234567')
    expect(zaloFromPhone('+84 901.234.567')).toBe('https://zalo.me/0901234567')
  })
  it('trống hoặc không phải số di động thì bỏ qua', () => {
    expect(zaloFromPhone(undefined)).toBeUndefined()
    expect(zaloFromPhone('1900 1234')).toBeUndefined()
  })
})
