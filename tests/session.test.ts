import { beforeAll, describe, expect, it } from 'vitest'
import { createSessionToken, verifySessionToken } from '@/lib/auth/session'
import { createRateLimiter } from '@/lib/auth/rate-limit'

beforeAll(() => {
  process.env.SESSION_SECRET = 'test-secret-that-is-at-least-32-characters-long'
})

describe('phiên đăng nhập', () => {
  it('token còn hạn', async () => {
    const t = await createSessionToken('a@b.vn', new Date('2026-12-16'))
    expect(await verifySessionToken(t, new Date('2026-12-20'))).toEqual({ email: 'a@b.vn' })
  })
  it('hết hạn sau 7 ngày', async () => {
    const t = await createSessionToken('a@b.vn', new Date('2026-12-16'))
    expect(await verifySessionToken(t, new Date('2026-12-24'))).toBeNull()
  })
  it('token bị sửa', async () => {
    const t = await createSessionToken('a@b.vn')
    expect(await verifySessionToken(t.slice(0, -2) + 'xx')).toBeNull()
  })
  it('chuỗi rác', async () => expect(await verifySessionToken('abc')).toBeNull())
  it('đổi mật khẩu admin thì mọi phiên cũ hết hiệu lực', async () => {
    process.env.ADMIN_PASSWORD_HASH = 'hash-cu'
    const t = await createSessionToken('a@b.vn')
    expect(await verifySessionToken(t)).toEqual({ email: 'a@b.vn' })
    process.env.ADMIN_PASSWORD_HASH = 'hash-moi'
    expect(await verifySessionToken(t)).toBeNull()
  })
})

describe('giới hạn đăng nhập', () => {
  it('chặn lần thứ 6 trong 15 phút, mở lại sau đó', () => {
    const rl = createRateLimiter({ max: 5, windowMs: 900000 })
    for (let i = 0; i < 5; i++) expect(rl.hit('ip', 0).allowed).toBe(true)
    const blocked = rl.hit('ip', 1000)
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterMs).toBe(899000)
    expect(rl.hit('ip', 900001).allowed).toBe(true)
  })
  it('reset xóa bộ đếm', () => {
    const rl = createRateLimiter({ max: 1, windowMs: 1000 })
    rl.hit('k', 0)
    rl.reset('k')
    expect(rl.hit('k', 1).allowed).toBe(true)
  })
})
