import { describe, expect, it } from 'vitest'
import { productStats } from '@/lib/admin-stats'

describe('productStats', () => {
  it('đếm hiển thị, ẩn, thiếu link', () => {
    expect(
      productStats([
        { visible: true, shopeeUrl: 'https://shopee.vn/a', tiktokUrl: 'https://www.tiktok.com/a' },
        { visible: false, shopeeUrl: 'https://shopee.vn/b', tiktokUrl: '' },
        { visible: true, shopeeUrl: null, tiktokUrl: undefined },
      ]),
    ).toEqual({ total: 3, visible: 2, hidden: 1, missingLinks: 2 })
  })
})
