'use server'
import { fieldErrors } from '@/lib/admin-forms'
import { requireAdmin } from '@/lib/auth/require-admin'
import { actionError } from '@/lib/errors'
import { revalidatePost } from '@/lib/revalidate'
import { deletePost, savePost, setPostVisible } from '@/lib/sanity/mutations'
import { postInput } from '@/lib/validation'
import type { FormResult } from './site'

export async function savePostAction(raw: unknown, opts: { id?: string; rev?: string }): Promise<FormResult & { slug?: string }> {
  await requireAdmin()
  const parsed = postInput.safeParse(raw)
  if (!parsed.success) return { ok: false, error: 'Chưa lưu được. Hãy sửa những ô có chữ đỏ rồi bấm Lưu lại.', fieldErrors: fieldErrors(parsed.error.issues) }
  try {
    const r = await savePost(parsed.data, opts)
    revalidatePost(r.slug, r.oldSlug ?? undefined)
    return { ok: true, id: r.id, rev: r.rev, slug: r.slug }
  } catch (e) {
    return actionError(e)
  }
}

export async function togglePostAction(id: string, visible: boolean): Promise<FormResult> {
  await requireAdmin()
  try {
    const { slug } = await setPostVisible(id, visible)
    revalidatePost(slug)
    return { ok: true }
  } catch (e) {
    return actionError(e)
  }
}

export async function deletePostAction(id: string, slug: string): Promise<FormResult> {
  await requireAdmin()
  try {
    await deletePost(id)
    revalidatePost(slug)
    return { ok: true }
  } catch (e) {
    return actionError(e)
  }
}
