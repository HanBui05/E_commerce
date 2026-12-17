// Runs in the browser before upload: Vercel rejects request bodies over 4.5MB and phone photos are often 5–8MB.
// The site never shows a photo wider than ~1600px, so 2560px loses nothing visible.

const MAX_SIDE = 2560
const KEEP_BELOW_BYTES = 2 * 1024 * 1024
const QUALITY = 0.88

type ShrinkPlan = { width: number; height: number; type: 'image/jpeg' | 'image/png'; quality: number }

/** null = upload as is. PNG stays PNG (may be transparent); WebP becomes JPEG because Safari cannot encode WebP. */
export function shrinkPlan(width: number, height: number, bytes: number, type: string): ShrinkPlan | null {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height))
  if (scale === 1 && bytes <= KEEP_BELOW_BYTES) return null
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
    type: type === 'image/png' ? 'image/png' : 'image/jpeg',
    quality: QUALITY,
  }
}

/** Smaller copy of the photo, or the original when it is already small, cannot be decoded, or would not get smaller. */
export async function shrinkImage(file: File): Promise<File> {
  let bitmap: ImageBitmap | undefined
  try {
    // Decoding applies the EXIF rotation, so phone photos stay upright after the server strips metadata.
    bitmap = await createImageBitmap(file)
    const plan = shrinkPlan(bitmap.width, bitmap.height, file.size, file.type)
    if (!plan) return file
    const canvas = document.createElement('canvas')
    canvas.width = plan.width
    canvas.height = plan.height
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, plan.width, plan.height)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, plan.type, plan.quality))
    if (!blob || blob.size >= file.size) return file
    const name = plan.type === file.type ? file.name : file.name.replace(/\.\w+$/, '') + '.jpg'
    return new File([blob], name, { type: plan.type, lastModified: file.lastModified })
  } catch {
    return file
  } finally {
    bitmap?.close()
  }
}
