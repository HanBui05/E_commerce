import type { SanityImage } from '@/lib/image'

export type PortableText = Array<{ _type: string; _key: string; [k: string]: unknown }>

import type { Variant } from '@/lib/variants'

/** imageRef: product image shown when this color is picked. */
export type Color = { name: string; hex: string; imageRef?: string }

export type ProductCard = {
  _id: string
  name: string
  slug: string
  sku?: string
  price: number
  compareAtPrice?: number | null
  image?: SanityImage
  image2?: SanityImage
  colors?: Color[]
  featured?: boolean
  isNew?: boolean
  categorySlug?: string
  /** Only price and availability, for the "from …" price on cards; null when the product has no table. */
  sizes?: string[] | null
  variants?: { color?: string; size?: string; price?: number | null; available?: boolean }[] | null
}

export type Product = ProductCard & {
  _updatedAt: string
  category: { _id: string; name: string; slug: string }
  description?: PortableText
  specs?: { label: string; value: string }[]
  sizes?: string[]
  variants?: Variant[]
  images: SanityImage[]
  shopeeUrl?: string | null
  tiktokUrl?: string | null
  seoTitle?: string
  seoDescription?: string
}

export type Category = {
  _id: string
  name: string
  slug: string
  description?: string
  image?: SanityImage
}

export type Banner = {
  _id: string
  imageDesktop: SanityImage
  imageMobile?: SanityImage | null
  alt: string
  link?: string
}

export type PostCard = {
  _id: string
  title: string
  slug: string
  excerpt?: string
  coverImage?: SanityImage
  publishedAt: string
}

export type Post = PostCard & {
  _updatedAt: string
  content?: PortableText
  relatedProducts: ProductCard[]
  seoTitle?: string
  seoDescription?: string
}

export type SiteSettings = {
  shopName: string
  logo?: SanityImage
  hotline?: string
  zaloUrl?: string
  facebookUrl?: string
  shopeeShopUrl?: string
  tiktokShopUrl?: string
  address?: string
  email?: string
  sizeGuide?: { waist: string; length: string }[]
}

export type AboutPage = { title: string; content?: PortableText; image?: SanityImage }

export type SitemapEntry = { slug: string; _updatedAt: string }
