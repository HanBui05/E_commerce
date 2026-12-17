'use server'
// Categories, banners, shop settings and the about page.
import { fieldErrors } from '@/lib/admin-forms'
import { requireAdmin } from '@/lib/auth/require-admin'
import { actionError } from '@/lib/errors'
import { revalidateTags } from '@/lib/revalidate'
import { deleteCategory, reorder, saveAbout, saveBannerImages, saveCategory, saveSettings } from '@/lib/sanity/mutations'
import { aboutInput, bannerImagesInput, categoryInput, settingsInput } from '@/lib/validation'

export type FormResult = { ok: true; id?: string; rev?: string } | { ok: false; error: string; fieldErrors?: Record<string, string> }

const invalid = (issues: { path: PropertyKey[]; message: string }[]): FormResult => ({ ok: false, error: 'Chưa lưu được. Hãy sửa những ô có chữ đỏ rồi bấm Lưu lại.', fieldErrors: fieldErrors(issues) })

export async function saveCategoryAction(raw: unknown, opts: { id?: string; rev?: string }): Promise<FormResult> {
  await requireAdmin()
  const parsed = categoryInput.safeParse(raw)
  if (!parsed.success) return invalid(parsed.error.issues)
  try {
    const r = await saveCategory(parsed.data, opts)
    revalidateTags('categories', 'products')
    return { ok: true, id: r.id, rev: r.rev }
  } catch (e) {
    return actionError(e)
  }
}

export async function deleteCategoryAction(id: string): Promise<FormResult> {
  await requireAdmin()
  try {
    await deleteCategory(id)
    revalidateTags('categories', 'products')
    return { ok: true }
  } catch (e) {
    return actionError(e)
  }
}

export async function saveBannersAction(raw: unknown): Promise<FormResult> {
  await requireAdmin()
  const parsed = bannerImagesInput.safeParse(raw)
  if (!parsed.success) return invalid(parsed.error.issues)
  try {
    await saveBannerImages(parsed.data)
    revalidateTags('banners')
    return { ok: true }
  } catch (e) {
    return actionError(e)
  }
}

export async function reorderAction(type: 'category' | 'banner', ids: string[]): Promise<FormResult> {
  await requireAdmin()
  if (!Array.isArray(ids) || ids.some((i) => typeof i !== 'string')) return { ok: false, error: 'Có lỗi khi gửi. Hãy tải lại trang rồi thử lại.' }
  try {
    await reorder(type, ids)
    revalidateTags(type === 'banner' ? 'banners' : 'categories')
    return { ok: true }
  } catch (e) {
    return actionError(e)
  }
}

export async function saveSettingsAction(raw: unknown): Promise<FormResult> {
  await requireAdmin()
  const parsed = settingsInput.safeParse(raw)
  if (!parsed.success) return invalid(parsed.error.issues)
  try {
    await saveSettings(parsed.data)
    revalidateTags('settings')
    return { ok: true }
  } catch (e) {
    return actionError(e)
  }
}

export async function saveAboutAction(raw: unknown): Promise<FormResult> {
  await requireAdmin()
  const parsed = aboutInput.safeParse(raw)
  if (!parsed.success) return invalid(parsed.error.issues)
  try {
    await saveAbout(parsed.data)
    revalidateTags('about')
    return { ok: true }
  } catch (e) {
    return actionError(e)
  }
}
