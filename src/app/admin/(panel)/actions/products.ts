'use server'
import { requireAdmin } from '@/lib/auth/require-admin'
import { actionError, type ActionResult } from '@/lib/errors'
import { revalidateProduct, revalidateTags } from '@/lib/revalidate'
import { deleteProduct, setProductVisible } from '@/lib/sanity/mutations'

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
