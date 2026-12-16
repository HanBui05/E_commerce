import { describe, expect, it } from 'vitest'
import { clientIp, createRateLimiter } from '@/lib/auth/rate-limit'
import { config } from '@/proxy'

const h = (o: Record<string, string>) => ({ get: (n: string) => o[n] ?? null })

describe('clientIp', () => {
  it('ưu tiên x-real-ip do proxy tin cậy đặt', () => {
    expect(clientIp(h({ 'x-real-ip': '1.1.1.1', 'x-forwarded-for': '9.9.9.9, 1.1.1.1' }))).toBe('1.1.1.1')
  })
  it('không có x-real-ip thì lấy địa chỉ cuối của x-forwarded-for (do proxy thêm vào), không lấy địa chỉ đầu do client tự điền', () => {
    expect(clientIp(h({ 'x-forwarded-for': '6.6.6.6, 2.2.2.2' }))).toBe('2.2.2.2')
  })
})

describe('createRateLimiter', () => {
  it('dọn các key đã hết hạn để Map không phình mãi', () => {
    const l = createRateLimiter({ max: 5, windowMs: 1000 })
    for (let i = 0; i < 100; i++) l.hit('ip' + i, 0)
    l.hit('moi', 5000)
    expect(l.size()).toBe(1)
  })
})

describe('proxy matcher', () => {
  // Proxy buffers request bodies only up to 10MB; uploads (≤15MB) must not pass through it.
  it('không chặn đường upload ảnh', () => {
    expect(config.matcher.some((m) => m.startsWith('/api/admin'))).toBe(false)
  })
})
