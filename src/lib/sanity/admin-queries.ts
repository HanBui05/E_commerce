import 'server-only'
import type { SanityImage } from '@/lib/image'
import { readClient } from './client'

// Admin reads are never cached: the admin must always see the latest data, hidden items included.

export type AdminProductRow = {
  _id: string
  name: string
  slug: string
  sku?: string
  price: number
  visible: boolean
  shopeeUrl?: string | null
  tiktokUrl?: string | null
  image?: SanityImage
  categoryName?: string
  _updatedAt: string
}

export function getAdminProducts(): Promise<AdminProductRow[]> {
  return readClient().fetch(
    `*[_type == "product"] | order(_updatedAt desc){ _id, name, "slug": slug.current, sku, price, "visible": coalesce(visible, false), shopeeUrl, tiktokUrl, "image": images[0], "categoryName": category->name, _updatedAt }`,
  )
}

export function getAdminProduct(id: string) {
  return readClient().fetch<Record<string, unknown> | null>(`*[_type == "product" && _id == $id][0]{ ..., "categoryId": category._ref }`, { id })
}

export function getAdminCategories() {
  return readClient().fetch<{ _id: string; _rev: string; name: string; slug: string; description?: string; image?: SanityImage; visible: boolean; productCount: number }[]>(
    `*[_type == "category"] | order(sortOrder asc, name asc){ _id, _rev, name, "slug": slug.current, description, image, "visible": coalesce(visible, true), "productCount": count(*[_type == "product" && references(^._id)]) }`,
  )
}

export function getAdminBanners() {
  return readClient().fetch<{ _id: string; _rev: string; imageDesktop?: SanityImage; imageMobile?: SanityImage; alt: string; link?: string; visible: boolean }[]>(
    `*[_type == "banner"] | order(sortOrder asc){ _id, _rev, imageDesktop, imageMobile, alt, link, "visible": coalesce(visible, true) }`,
  )
}

export function getAdminSettings() {
  return readClient().fetch<Record<string, unknown> | null>(`*[_id == "siteSettings"][0]`)
}

export function getAdminAbout() {
  return readClient().fetch<Record<string, unknown> | null>(`*[_id == "aboutPage"][0]`)
}

export function getAdminPosts() {
  return readClient().fetch<{ _id: string; title: string; slug: string; visible: boolean; publishedAt?: string; hasCover: boolean; _updatedAt: string }[]>(
    `*[_type == "post"] | order(coalesce(publishedAt, _createdAt) desc){ _id, title, "slug": slug.current, "visible": coalesce(visible, false), publishedAt, "hasCover": defined(coverImage.asset), _updatedAt }`,
  )
}

export function getAdminPost(id: string) {
  return readClient().fetch<Record<string, unknown> | null>(`*[_type == "post" && _id == $id][0]{ ..., "relatedProductIds": relatedProducts[]._ref }`, { id })
}

export function getProductOptions() {
  return readClient().fetch<{ _id: string; name: string; sku?: string }[]>(`*[_type == "product"] | order(name asc){ _id, name, sku }`)
}
