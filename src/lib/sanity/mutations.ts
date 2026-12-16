import 'server-only'
import type { SanityClient } from '@sanity/client'
import { ValidationError } from '@/lib/errors'
import { writeClient } from './client'

export type Deps = { client?: SanityClient }
const db = (deps?: Deps) => deps?.client ?? writeClient()

export async function setProductVisible(id: string, visible: boolean, deps?: Deps): Promise<{ slug: string }> {
  const client = db(deps)
  if (visible) {
    const images = await client.fetch<number>('count(*[_id == $id][0].images)', { id })
    if (!images) throw new ValidationError('Cần ít nhất 1 ảnh để hiển thị sản phẩm')
  }
  const doc = await client.patch(id).set({ visible }).commit<{ slug?: { current?: string } }>()
  return { slug: doc.slug?.current ?? '' }
}

/** Removes the product and its mentions in blog posts (Sanity refuses to delete a referenced document). */
export async function deleteProduct(id: string, deps?: Deps): Promise<void> {
  const client = db(deps)
  const posts = await client.fetch<string[]>('*[_type == "post" && references($id)]._id', { id })
  const tx = client.transaction()
  for (const postId of posts ?? []) tx.patch(postId, (p) => p.unset([`relatedProducts[_ref == "${id}"]`]))
  tx.delete(id)
  await tx.commit()
}
