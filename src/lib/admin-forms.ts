// Sanity documents → form values (inverse of the doc builders in mutations.ts).
import type { PortableTextBlock } from '@/lib/richtext/convert'
import type { ImageInput, PostInput, ProductInput } from '@/lib/validation'

type Img = { asset?: { _ref?: string }; alt?: string; caption?: string; hotspot?: { x: number; y: number } } | undefined

export function fromSanityImage(img: Img): ImageInput | undefined {
  if (!img?.asset?._ref) return undefined
  return {
    assetRef: img.asset._ref,
    alt: img.alt ?? '',
    ...(img.caption ? { caption: img.caption } : {}),
    ...(img.hotspot ? { hotspot: { x: img.hotspot.x, y: img.hotspot.y } } : {}),
  }
}

const strip = <T extends object>(items?: T[] | null) => (items ?? []).map((it) => Object.fromEntries(Object.entries(it).filter(([k]) => k !== '_key')) as T)

/** Spec names offered on every product; rows left without a value are dropped on save. */
export const SPEC_PRESETS: ProductInput['specs'] = [
  { label: 'Chất liệu', value: '' },
  { label: 'Kích thước', value: '' },
  { label: 'Bảo hành', value: '' },
]

export const emptyProduct: ProductInput = {
  name: '', slug: '', sku: '', categoryId: '', price: 0, compareAtPrice: null, description: [], specs: SPEC_PRESETS, colors: [], sizes: [], variants: [], images: [],
  shopeeUrl: '', tiktokUrl: '', visible: false, featured: false, isNew: true, seoTitle: '', seoDescription: '',
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- raw Sanity document
export function productFormValues(doc: Record<string, any>): ProductInput {
  return {
    name: doc.name ?? '',
    slug: doc.slug?.current ?? '',
    sku: doc.sku ?? '',
    categoryId: doc.categoryId ?? doc.category?._ref ?? '',
    price: doc.price ?? 0,
    compareAtPrice: doc.compareAtPrice ?? null,
    description: (doc.description ?? []) as PortableTextBlock[],
    specs: doc.specs?.length ? strip(doc.specs) : SPEC_PRESETS,
    colors: strip(doc.colors),
    sizes: doc.sizes ?? [],
    variants: strip(doc.variants),
    images: ((doc.images ?? []) as Img[]).map(fromSanityImage).filter((i): i is ImageInput => Boolean(i)),
    shopeeUrl: doc.shopeeUrl ?? '',
    tiktokUrl: doc.tiktokUrl ?? '',
    visible: Boolean(doc.visible),
    featured: Boolean(doc.featured),
    isNew: Boolean(doc.isNew),
    seoTitle: doc.seoTitle ?? '',
    seoDescription: doc.seoDescription ?? '',
  }
}

export const emptyPost = (): PostInput => ({
  title: '', slug: '', excerpt: '', content: [], relatedProductIds: [], publishedAt: new Date().toISOString(), visible: false, seoTitle: '', seoDescription: '',
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- raw Sanity document
export function postFormValues(doc: Record<string, any>): PostInput {
  return {
    title: doc.title ?? '',
    slug: doc.slug?.current ?? '',
    excerpt: doc.excerpt ?? '',
    coverImage: fromSanityImage(doc.coverImage),
    content: (doc.content ?? []) as PortableTextBlock[],
    relatedProductIds: (doc.relatedProductIds ?? []).filter(Boolean),
    publishedAt: doc.publishedAt ?? doc._createdAt ?? new Date().toISOString(),
    visible: Boolean(doc.visible),
    seoTitle: doc.seoTitle ?? '',
    seoDescription: doc.seoDescription ?? '',
  }
}

/** zod issues → { "images": "…", "colors.0.hex": "…" } (first message per field). */
export function fieldErrors(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const out: Record<string, string> = {}
  for (const i of issues) {
    const k = i.path.map(String).join('.') || '_'
    out[k] ??= i.message
  }
  return out
}
