import 'server-only'
import { fillVariantSkus, syncVariants } from '@/lib/variants'
import type { SanityClient } from '@sanity/client'
import { ConflictError, ValidationError } from '@/lib/errors'
import { slugify, uniqueSlug } from '@/lib/format'
import type { AboutInput, CategoryInput, ImageInput, PostInput, ProductInput, SettingsInput } from '@/lib/validation'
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

// ---- helpers shared by every save -----------------------------------------

const newKey = () => crypto.randomUUID().replace(/-/g, '').slice(0, 12)
const withKeys = <T extends object>(items: T[]) => items.map((it) => ({ _key: newKey(), ...it }))
const ref = (id: string) => ({ _type: 'reference' as const, _ref: id })

/** fallbackAlt fills the image description when the admin left it blank. */
export function toSanityImage(img: ImageInput, fallbackAlt = '') {
  return {
    _type: 'image' as const,
    _key: newKey(),
    asset: ref(img.assetRef),
    alt: img.alt || fallbackAlt,
    ...(img.caption ? { caption: img.caption } : {}),
    ...(img.hotspot ? { hotspot: img.hotspot } : {}),
  }
}

/** Free slug for a document of `type` (other documents' slugs are taken). */
async function resolveSlug(client: SanityClient, type: string, wanted: string, fallback: string, id?: string) {
  const r = await client.fetch<{ taken: string[]; oldSlug: string | null }>(
    `{ "taken": *[_type == $type && _id != $id].slug.current, "oldSlug": *[_id == $id][0].slug.current }`,
    { type, id: id ?? '' },
  )
  const slug = uniqueSlug(slugify(wanted || fallback), new Set(r?.taken ?? []))
  return { slug, oldSlug: r?.oldSlug ?? null }
}

const isConflict = (e: unknown) => (e as { statusCode?: number })?.statusCode === 409

/** Create, or update guarded by the revision the form was loaded with. */
async function writeDoc(client: SanityClient, type: string, doc: Record<string, unknown>, unset: string[], opts: { id?: string; rev?: string }) {
  try {
    if (!opts.id) {
      const created = await client.create({ _type: type, ...doc })
      return { id: created._id, rev: created._rev }
    }
    let patch = client.patch(opts.id)
    if (opts.rev) patch = patch.ifRevisionId(opts.rev)
    patch = patch.set(doc)
    if (unset.length) patch = patch.unset(unset)
    const saved = await patch.commit()
    return { id: saved._id, rev: saved._rev }
  } catch (e) {
    if (isConflict(e)) throw new ConflictError('Dữ liệu đã thay đổi ở nơi khác. Hãy tải lại trang.')
    throw e
  }
}

export type SaveResult = { id: string; rev: string; slug: string; oldSlug: string | null; sku?: string }

/** "SP-TL" -> next free "SP-TL-NN"; empty -> "SP-NN"; a code already ending in "-<number>" is kept. */
export function makeSku(typed: string, existing: string[]) {
  const t = typed.trim().toUpperCase().replace(/-+$/, '')
  if (/-\d+$/.test(t)) return typed.trim()
  const prefix = (t || 'SP') + '-'
  const nums = existing.map((s) => s.toUpperCase()).filter((s) => s.startsWith(prefix) && /^\d+$/.test(s.slice(prefix.length)))
  const max = Math.max(0, ...nums.map((s) => Number(s.slice(prefix.length))))
  return prefix + String(max + 1).padStart(2, '0')
}

export async function saveProduct(input: ProductInput, opts: { id?: string; rev?: string }, deps?: Deps): Promise<SaveResult> {
  if (input.visible && input.images.length === 0) throw new ValidationError('Cần ít nhất 1 ảnh để hiển thị sản phẩm')
  const client = db(deps)
  const { slug, oldSlug } = await resolveSlug(client, 'product', input.slug, input.name, opts.id)
  // shortcut: two saves at the same instant could get the same code; fine for a single admin.
  const sku = /-\d+$/.test(input.sku.trim())
    ? input.sku.trim()
    : makeSku(input.sku, (await client.fetch<string[]>(`*[_type == "product" && _id != $id && defined(sku)].sku`, { id: opts.id ?? '' })) ?? [])
  const doc = {
    name: input.name,
    slug: { _type: 'slug', current: slug },
    sku,
    category: ref(input.categoryId),
    price: input.price,
    description: input.description,
    specs: withKeys(input.specs),
    colors: withKeys(
      input.colors.map((c) => ({
        name: c.name,
        hex: c.hex.toUpperCase(),
        ...(c.imageRef && input.images.some((i) => i.assetRef === c.imageRef) ? { imageRef: c.imageRef } : {}),
      })),
    ),
    sizes: input.sizes,
    variants: withKeys(fillVariantSkus(sku, syncVariants(input.colors.map((c) => c.name), input.sizes, input.variants ?? []))),
    images: input.images.map((img) => toSanityImage(img, input.name)),
    shopeeUrl: input.shopeeUrl,
    tiktokUrl: input.tiktokUrl,
    visible: input.visible,
    featured: input.featured,
    isNew: input.isNew,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
    ...(input.compareAtPrice != null ? { compareAtPrice: input.compareAtPrice } : {}),
  }
  const { id, rev } = await writeDoc(client, 'product', doc, input.compareAtPrice == null ? ['compareAtPrice'] : [], opts)
  return { id, rev, slug, oldSlug, sku }
}

// ---- categories, banners, singletons ----------------------------------------

export async function saveCategory(input: CategoryInput, opts: { id?: string; rev?: string }, deps?: Deps): Promise<SaveResult> {
  const client = db(deps)
  const { slug, oldSlug } = await resolveSlug(client, 'category', input.slug, input.name, opts.id)
  const doc = {
    name: input.name,
    slug: { _type: 'slug', current: slug },
    description: input.description,
    visible: input.visible,
    ...(input.image ? { image: toSanityImage(input.image, input.name) } : {}),
  }
  const { id, rev } = await writeDoc(client, 'category', doc, input.image ? [] : ['image'], opts)
  return { id, rev, slug, oldSlug }
}

export async function deleteCategory(id: string, deps?: Deps): Promise<void> {
  const client = db(deps)
  const n = await client.fetch<number>('count(*[_type == "product" && category._ref == $id])', { id })
  if (n > 0) throw new ValidationError(`Danh mục còn ${n} sản phẩm, hãy chuyển sản phẩm sang danh mục khác trước.`)
  await client.delete(id)
}

/** Replaces every home banner with these images, in order, in one transaction. */
export async function saveBannerImages(images: ImageInput[], deps?: Deps): Promise<void> {
  const client = db(deps)
  const old = await client.fetch<string[]>('*[_type == "banner"]._id')
  const tx = client.transaction()
  for (const id of old ?? []) tx.delete(id)
  images.forEach((img, i) =>
    tx.create({ _type: 'banner', imageDesktop: toSanityImage(img, `Banner trang chủ ${i + 1}`), alt: img.alt || `Banner trang chủ ${i + 1}`, visible: true, sortOrder: i }),
  )
  await tx.commit()
}

/** Writes sortOrder = position in `ids`, all in one transaction. Every id must be a category. */
export async function reorderCategories(ids: string[], deps?: Deps): Promise<void> {
  const client = db(deps)
  const n = await client.fetch<number>('count(*[_type == "category" && _id in $ids])', { ids })
  if (n !== new Set(ids).size || n !== ids.length) throw new ValidationError('Danh sách đã thay đổi. Hãy tải lại trang rồi sắp xếp lại.')
  const tx = client.transaction()
  ids.forEach((id, i) => tx.patch(id, (p) => p.set({ sortOrder: i })))
  await tx.commit()
}

export async function saveSettings(input: SettingsInput, deps?: Deps): Promise<void> {
  const { logo, sizeGuide, ...rest } = input
  await db(deps).createOrReplace({
    _id: 'siteSettings',
    _type: 'siteSettings',
    ...rest,
    sizeGuide: withKeys(sizeGuide),
    ...(logo ? { logo: toSanityImage(logo, input.shopName) } : {}),
  })
}

export async function saveAbout(input: AboutInput, deps?: Deps): Promise<void> {
  await db(deps).createOrReplace({
    _id: 'aboutPage',
    _type: 'aboutPage',
    title: input.title,
    content: input.content,
    ...(input.image ? { image: toSanityImage(input.image, input.title) } : {}),
  })
}

// ---- blog posts ---------------------------------------------------------------

export async function savePost(input: PostInput, opts: { id?: string; rev?: string }, deps?: Deps): Promise<SaveResult> {
  const client = db(deps)
  if (input.visible && !input.coverImage) throw new ValidationError('Cần ảnh bìa để đăng bài')
  const { slug, oldSlug } = await resolveSlug(client, 'post', input.slug, input.title, opts.id)
  const doc = {
    title: input.title,
    slug: { _type: 'slug', current: slug },
    excerpt: input.excerpt,
    content: input.content,
    relatedProducts: input.relatedProductIds.map((id) => ({ ...ref(id), _key: newKey() })),
    publishedAt: input.publishedAt,
    visible: input.visible,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
    ...(input.coverImage ? { coverImage: toSanityImage(input.coverImage, input.title) } : {}),
  }
  const { id, rev } = await writeDoc(client, 'post', doc, input.coverImage ? [] : ['coverImage'], opts)
  return { id, rev, slug, oldSlug }
}

export async function setPostVisible(id: string, visible: boolean, deps?: Deps): Promise<{ slug: string }> {
  const client = db(deps)
  if (visible) {
    const hasCover = await client.fetch<boolean>('defined(*[_id == $id][0].coverImage.asset)', { id })
    if (!hasCover) throw new ValidationError('Cần ảnh bìa để đăng bài')
  }
  const doc = await client.patch(id).set({ visible }).commit<{ slug?: { current?: string } }>()
  return { slug: doc.slug?.current ?? '' }
}

export async function deletePost(id: string, deps?: Deps): Promise<void> {
  await db(deps).delete(id)
}
