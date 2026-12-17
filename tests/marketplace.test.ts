import { describe, expect, it } from 'vitest'
import { isValidMarketplaceUrl, marketplaceOf } from '@/lib/marketplace'

describe('marketplaceOf', () => {
  it('nhận link Shopee', () => {
    expect(marketplaceOf('https://shopee.vn/abc-i.1.2')).toBe('shopee')
    expect(marketplaceOf('https://s.shopee.vn/xyz')).toBe('shopee')
    expect(marketplaceOf('https://shope.ee/abc')).toBe('shopee')
  })
  it('nhận link TikTok', () => {
    expect(marketplaceOf('https://vt.tiktok.com/ZS123/')).toBe('tiktok')
    expect(marketplaceOf('https://vm.tiktok.com/ZS123/')).toBe('tiktok')
    expect(marketplaceOf('https://www.tiktok.com/view/product/1')).toBe('tiktok')
  })
  it('từ chối http', () => expect(marketplaceOf('http://shopee.vn/a')).toBeNull())
  it('từ chối domain giả mạo', () => {
    expect(marketplaceOf('https://shopee.vn.evil.com/a')).toBeNull()
    expect(marketplaceOf('https://evilshopee.vn/a')).toBeNull()
  })
  it('từ chối chuỗi không phải link', () => {
    expect(marketplaceOf('javascript:alert(1)')).toBeNull()
    expect(marketplaceOf('không phải link')).toBeNull()
    expect(marketplaceOf('')).toBeNull()
  })
})

describe('isValidMarketplaceUrl', () => {
  it('đúng sàn', () => expect(isValidMarketplaceUrl('https://shopee.vn/a', 'shopee')).toBe(true))
  it('sai sàn', () => expect(isValidMarketplaceUrl('https://shopee.vn/a', 'tiktok')).toBe(false))
})

it('nhận link rút gọn khi bấm "Chia sẻ" trong app Shopee/TikTok', () => {
  expect(isValidMarketplaceUrl('https://vn.shp.ee/GwuRQVpg', 'shopee')).toBe(true)
  expect(isValidMarketplaceUrl('https://shp.ee/GwuRQVpg', 'shopee')).toBe(true)
  expect(isValidMarketplaceUrl('https://vt.tiktok.com/ZS9aAyUPNWW9Y-mqNyz/', 'tiktok')).toBe(true)
  // Look-alike domains stay rejected.
  expect(isValidMarketplaceUrl('https://vn.shp.ee.evil.com/x', 'shopee')).toBe(false)
  expect(isValidMarketplaceUrl('https://notshp.ee/x', 'shopee')).toBe(false)
})
