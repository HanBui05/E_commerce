import { describe, expect, it } from 'vitest'
import { parseEnv } from '@/lib/env'

const valid = {
  SANITY_PROJECT_ID: 'abc123',
  SANITY_DATASET: 'production',
  SANITY_READ_TOKEN: 'read',
  SANITY_WRITE_TOKEN: 'write',
  NEXT_PUBLIC_SANITY_PROJECT_ID: 'abc123',
  NEXT_PUBLIC_SANITY_DATASET: 'production',
  ADMIN_EMAIL: 'admin@shop.vn',
  ADMIN_PASSWORD_HASH: '$2b$12$nEDbdHYN10l8A/f8r1IoHePHMz.bJtV7NHPhkrkrZjDB.aWEdttV2',
  SESSION_SECRET: 'x'.repeat(32),
  NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
}

describe('parseEnv', () => {
  it('báo lỗi khi thiếu SANITY_PROJECT_ID', () => {
    expect(() => parseEnv({ ...valid, SANITY_PROJECT_ID: undefined })).toThrow(/SANITY_PROJECT_ID/)
  })
  it('báo lỗi khi SESSION_SECRET ngắn hơn 32 ký tự', () => {
    expect(() => parseEnv({ ...valid, SESSION_SECRET: 'x' })).toThrow(/SESSION_SECRET/)
  })
  it('NEXT_PUBLIC_GA_ID là tùy chọn', () => {
    expect(parseEnv(valid).NEXT_PUBLIC_GA_ID).toBeUndefined()
  })
})

describe('ADMIN_PASSWORD_HASH', () => {
  it('bỏ dấu \\ trước $ (dạng escape dùng trong .env, docker --env-file giữ nguyên)', () => {
    expect(parseEnv({ ...valid, ADMIN_PASSWORD_HASH: '\\$2b\\$12\\$nEDbdHYN10l8A/f8r1IoHePHMz.bJtV7NHPhkrkrZjDB.aWEdttV2' }).ADMIN_PASSWORD_HASH).toBe('$2b$12$nEDbdHYN10l8A/f8r1IoHePHMz.bJtV7NHPhkrkrZjDB.aWEdttV2')
  })
  it('báo lỗi rõ khi hash đã bị hỏng (thiếu tiền tố $2)', () => {
    expect(() => parseEnv({ ...valid, ADMIN_PASSWORD_HASH: '/f8r1IoHePHMz.bJtV7NHPhkrkrZjDB.aWEdttV2' })).toThrow(/ADMIN_PASSWORD_HASH/)
  })
})
