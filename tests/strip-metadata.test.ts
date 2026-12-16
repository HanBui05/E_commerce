import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { stripMetadata } from '@/lib/strip-metadata'

async function jpegWithGps() {
  return sharp({ create: { width: 40, height: 20, channels: 3, background: '#884422' } })
    .jpeg()
    .withExif({ IFD0: { Make: 'iPhone' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '21/1 1/1 0/1' } })
    .withMetadata({ orientation: 6 })
    .toBuffer()
}

describe('stripMetadata', () => {
  it('xóa EXIF/GPS khỏi ảnh', async () => {
    const input = await jpegWithGps()
    expect((await sharp(input).metadata()).exif).toBeDefined()
    const { buffer } = await stripMetadata(input, 'image/jpeg')
    const meta = await sharp(buffer).metadata()
    expect(meta.exif).toBeUndefined()
    expect(buffer.includes(Buffer.from('iPhone'))).toBe(false)
  })
  it('xoay ảnh theo orientation rồi bỏ cờ', async () => {
    const { width, height, buffer } = await stripMetadata(await jpegWithGps(), 'image/jpeg')
    expect({ width, height }).toEqual({ width: 20, height: 40 })
    expect((await sharp(buffer).metadata()).orientation).toBeUndefined()
  })
  it('ảnh hỏng thì ném lỗi', async () => {
    await expect(stripMetadata(Buffer.from('không phải ảnh'), 'image/jpeg')).rejects.toThrow()
  })
})
