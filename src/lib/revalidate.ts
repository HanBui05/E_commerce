import 'server-only'
import { updateTag } from 'next/cache'

// updateTag (not revalidateTag): the admin sees its own change on the next render (read-your-writes).
export function revalidateProduct(...slugs: (string | undefined)[]) {
  updateTag('products')
  for (const s of slugs) if (s) updateTag(`product:${s}`)
}

export function revalidatePost(...slugs: (string | undefined)[]) {
  updateTag('posts')
  for (const s of slugs) if (s) updateTag(`post:${s}`)
}

export const revalidateTags = (...tags: string[]) => tags.forEach((t) => updateTag(t))
