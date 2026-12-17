export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024
/** What the browser may send after shrinking: Vercel refuses request bodies over 4.5MB. */
export const MAX_SEND_BYTES = 4 * 1024 * 1024
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function checkUpload(file: { type: string; size: number }): { ok: true } | { ok: false; error: string } {
  if (!ACCEPTED_TYPES.includes(file.type)) return { ok: false, error: 'Chỉ nhận ảnh JPG, PNG hoặc WebP. Ảnh iPhone (HEIC) hãy chuyển sang JPG trước.' }
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: 'Ảnh quá lớn (tối đa 15MB).' }
  return { ok: true }
}

export function isLowResolution(width: number, height: number): boolean {
  return Math.max(width, height) < 1200
}
