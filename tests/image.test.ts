import { beforeAll, describe, expect, it } from 'vitest'
import { imageUrl, ogImageUrl } from '@/lib/image'
import loader from '@/lib/sanity-loader'

beforeAll(() => {
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'abc123'
  process.env.NEXT_PUBLIC_SANITY_DATASET = 'production'
})

const img = { asset: { _ref: 'image-abc123def-2000x2500-jpg' }, hotspot: { x: 0.3, y: 0.7 } }

describe('imageUrl', () => {
  it('cắt theo tỉ lệ quanh điểm trọng tâm', () => {
    const u = new URL(imageUrl(img, { width: 800, aspect: 4 / 5 }))
    expect(u.hostname).toBe('cdn.sanity.io')
    expect(u.pathname).toBe('/images/abc123/production/abc123def-2000x2500.jpg')
    expect(u.searchParams.get('w')).toBe('800')
    expect(u.searchParams.get('h')).toBe('1000')
    expect(u.searchParams.get('fit')).toBe('crop')
    expect(u.searchParams.get('crop')).toBe('focalpoint')
    expect(u.searchParams.get('fp-x')).toBe('0.3')
    expect(u.searchParams.get('fp-y')).toBe('0.7')
    expect(u.searchParams.get('auto')).toBe('format')
    expect(u.searchParams.get('q')).toBe('75')
  })
  it('không có hotspot thì lấy tâm ảnh', () => {
    const u = new URL(imageUrl({ asset: img.asset }, { width: 400, aspect: 1 }))
    expect(u.searchParams.get('fp-x')).toBe('0.5')
    expect(u.searchParams.get('fp-y')).toBe('0.5')
  })
  it('không có aspect thì chỉ đặt chiều rộng', () => {
    const u = new URL(imageUrl(img, { width: 1200 }))
    expect(u.searchParams.get('w')).toBe('1200')
    expect(u.searchParams.get('h')).toBeNull()
  })
})

describe('ogImageUrl', () => {
  it('1200x630', () => {
    const o = new URL(ogImageUrl(img))
    expect([o.searchParams.get('w'), o.searchParams.get('h')]).toEqual(['1200', '630'])
  })
})

describe('sanity loader', () => {
  it('thay w và q, giữ các tham số khác', () => {
    const src = imageUrl(img, { width: 800, aspect: 4 / 5 })
    const l = new URL(loader({ src, width: 400, quality: 60 }))
    expect(l.searchParams.get('w')).toBe('400')
    expect(l.searchParams.get('h')).toBe('500') // giữ đúng tỉ lệ khi đổi chiều rộng
    expect(l.searchParams.get('q')).toBe('60')
    expect(l.searchParams.get('fp-x')).toBe('0.3')
  })
  it('không đụng tới ảnh ngoài Sanity', () => {
    expect(loader({ src: '/logo.svg', width: 100 })).toBe('/logo.svg')
  })
})
