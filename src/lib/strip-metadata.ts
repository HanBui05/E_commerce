import 'server-only'
import sharp from 'sharp'

/** Re-encodes the image without EXIF/GPS (sharp drops metadata unless asked to keep it) and bakes in the camera orientation. */
export async function stripMetadata(buf: Buffer, type: string): Promise<{ buffer: Buffer; width: number; height: number }> {
  const img = sharp(buf, { failOn: 'error', limitInputPixels: 60_000_000 }).rotate()
  const out =
    type === 'image/png' ? img.png() : type === 'image/webp' ? img.webp({ quality: 92 }) : img.jpeg({ quality: 92, mozjpeg: true })
  const { data, info } = await out.toBuffer({ resolveWithObject: true })
  return { buffer: data, width: info.width, height: info.height }
}
