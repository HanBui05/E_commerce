import { describe, expect, it } from 'vitest'
import { hashPassword, verifyPassword } from '@/lib/auth/password'

describe('password', () => {
  it('mật khẩu đúng khớp với hash', async () => {
    expect(await verifyPassword('mật khẩu đúng', await hashPassword('mật khẩu đúng'))).toBe(true)
  })
  it('mật khẩu sai không khớp', async () => {
    expect(await verifyPassword('sai', await hashPassword('mật khẩu đúng'))).toBe(false)
  })
  it('hash hỏng trả false, không ném lỗi', async () => {
    expect(await verifyPassword('x', 'không-phải-hash')).toBe(false)
  })
})
