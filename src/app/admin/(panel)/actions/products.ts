'use server'
import { redirect } from 'next/navigation'
import { fieldErrors } from '@/lib/admin-forms'
import { requireAdmin } from '@/lib/auth/require-admin'
import { actionError, type ActionResult } from '@/lib/errors'
import { revalidateProduct, revalidateTags } from '@/lib/revalidate'
import { deleteProduct, saveProduct, setProductVisible } from '@/lib/sanity/mutations'
import { productInput } from '@/lib/validation'

export async function toggleVisibleAction(id: string, visible: boolean): Promise<ActionResult> {
  await requireAdmin()
  try {
    const { slug } = await setProductVisible(id, visible)
    revalidateProduct(slug)
    return { ok: true }
  } catch (e) {
    return actionError(e)
  }
}

export async function deleteProductAction(id: string, slug: string): Promise<ActionResult> {
  await requireAdmin()
  try {
    await deleteProduct(id)
    revalidateProduct(slug)
    revalidateTags('posts')
    return { ok: true }
  } catch (e) {
    return actionError(e)
  }
}

export type SaveState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; rev?: string; slug?: string; sku?: string; savedAt?: number }

export async function saveProductAction(_prev: SaveState, formData: FormData): Promise<SaveState> {
  await requireAdmin()
  const id = String(formData.get('id') ?? '') || undefined
  const rev = String(formData.get('rev') ?? '') || undefined
  let raw: unknown
  try {
    raw = JSON.parse(String(formData.get('payload') ?? ''))
  } catch {
    return { ok: false, error: 'Có lỗi khi gửi. Hãy tải lại trang rồi thử lại.' }
  }
  const parsed = productInput.safeParse(raw)
  if (!parsed.success) return { ok: false, error: 'Chưa lưu được. Hãy sửa những ô có chữ đỏ rồi bấm Lưu lại.', fieldErrors: fieldErrors(parsed.error.issues) }

  let result
  try {
    result = await saveProduct(parsed.data, { id, rev })
  } catch (e) {
    return actionError(e)
  }
  revalidateProduct(result.slug, result.oldSlug ?? undefined)
  revalidateTags('posts')
  if (!id) redirect(`/admin/san-pham/${result.id}?moi=1`)
  return { ok: true, rev: result.rev, slug: result.slug, sku: result.sku, savedAt: Date.now() }
}
