import 'server-only'
import { zaloFromPhone } from '@/lib/buy-links'
import { cacheLife, cacheTag } from 'next/cache'
import { normalizeSearch } from '@/lib/format'
import { readClient } from './client'
import type { AboutPage, Banner, Category, Post, PostCard, Product, ProductCard, SiteSettings, SitemapEntry } from './types'

// ---- GROQ ----------------------------------------------------------------

const CARD = `{
  _id, name, "slug": slug.current, sku, price, compareAtPrice,
  "image": images[0], "image2": images[1], colors, featured, isNew,
  "categorySlug": category->slug.current,
  sizes,
  "variants": variants[]{ color, size, price, available }
}`

const POST_CARD = `{ _id, title, "slug": slug.current, excerpt, coverImage, publishedAt }`

export const PRODUCT_BY_SLUG = `*[_type == "product" && visible == true && slug.current == $slug][0]{
  _id, _updatedAt, name, "slug": slug.current, sku, price, compareAtPrice, colors, sizes, "variants": coalesce(variants, []), specs,
  description, images, shopeeUrl, tiktokUrl, featured, isNew, seoTitle, seoDescription,
  "image": images[0],
  "category": category->{ _id, name, "slug": slug.current },
  "categorySlug": category->slug.current
}`

// Same category first, then other products, so the section is never empty while the shop has more than one product.
export const RELATED = `*[_type == "product" && visible == true && _id != $productId]
  | order((category._ref == $categoryId) desc, featured desc, sortOrder asc, _createdAt desc)[0...$limit]${CARD}`

export const SEARCHABLE_PRODUCTS = `*[_type == "product" && visible == true] | order(_createdAt desc)${CARD}`

export const POST_BY_SLUG = `*[_type == "post" && visible == true && slug.current == $slug][0]{
  _id, _updatedAt, title, "slug": slug.current, excerpt, coverImage, publishedAt, content, seoTitle, seoDescription,
  "relatedProducts": coalesce(relatedProducts[@->visible == true]->${CARD}, [])
}`

const POSTS_PAGE = `{
  "items": *[_type == "post" && visible == true] | order(publishedAt desc)[$from...$to]${POST_CARD},
  "total": count(*[_type == "post" && visible == true])
}`

const LATEST_POSTS = `*[_type == "post" && visible == true && _id != $excludeId] | order(publishedAt desc)[0...$limit]${POST_CARD}`

const CATEGORIES = `*[_type == "category" && visible == true] | order(sortOrder asc, name asc){
  _id, name, "slug": slug.current, description, image
}`
const CATEGORY_BY_SLUG = `*[_type == "category" && visible == true && slug.current == $slug][0]{
  _id, name, "slug": slug.current, description, image
}`
const BANNERS = `*[_type == "banner" && visible == true] | order(sortOrder asc){ _id, imageDesktop, imageMobile, alt, link }`
const SETTINGS = `*[_id == "siteSettings"][0]`
const ABOUT = `*[_id == "aboutPage"][0]{ title, content, image }`
const SITEMAP = `{
  "products": *[_type == "product" && visible == true]{ "slug": slug.current, _updatedAt },
  "posts": *[_type == "post" && visible == true]{ "slug": slug.current, _updatedAt },
  "categories": *[_type == "category" && visible == true]{ "slug": slug.current, _updatedAt }
}`

export type ProductFilter = {
  category?: string
  minPrice?: number
  maxPrice?: number
  color?: string
  sort?: 'featured' | 'newest' | 'price-asc' | 'price-desc'
}

const ORDER: Record<NonNullable<ProductFilter['sort']>, string> = {
  featured: 'featured desc, sortOrder asc, _createdAt desc',
  newest: '_createdAt desc',
  'price-asc': 'price asc',
  'price-desc': 'price desc',
}

export function buildProductListQuery(f: ProductFilter): { query: string; params: Record<string, unknown> } {
  const conditions = ['_type == "product"', 'visible == true']
  const params: Record<string, unknown> = {}
  if (f.category) {
    conditions.push('category->slug.current == $category')
    params.category = f.category
  }
  if (f.minPrice != null) {
    conditions.push('price >= $minPrice')
    params.minPrice = f.minPrice
  }
  if (f.maxPrice != null) {
    conditions.push('price <= $maxPrice')
    params.maxPrice = f.maxPrice
  }
  if (f.color) {
    conditions.push('$color in colors[].hex')
    params.color = f.color
  }
  const query = `*[${conditions.join(' && ')}] | order(${ORDER[f.sort ?? 'featured']})${CARD}`
  return { query, params }
}

export function filterProductsInMemory(list: ProductCard[], q: string): ProductCard[] {
  const words = normalizeSearch(q).split(' ').filter(Boolean)
  if (words.length === 0) return []
  return list.filter((p) => {
    const haystack = normalizeSearch(`${p.name} ${p.sku ?? ''}`)
    return words.every((w) => haystack.includes(w))
  })
}

// ---- Cached readers ------------------------------------------------------
// Each reader is cached and tagged; admin server actions call updateTag() with the same tags.

async function fetchTagged<T>(query: string, params: Record<string, unknown>, tags: string[]): Promise<T> {
  'use cache'
  cacheLife('max')
  cacheTag(...tags)
  return readClient().fetch<T>(query, params)
}

export function getProducts(f: ProductFilter): Promise<ProductCard[]> {
  const { query, params } = buildProductListQuery(f)
  return fetchTagged(query, params, ['products'])
}

export function getProductBySlug(slug: string): Promise<Product | null> {
  return fetchTagged(PRODUCT_BY_SLUG, { slug }, ['products', `product:${slug}`])
}

export function getRelatedProducts(productId: string, categoryId: string, limit = 4): Promise<ProductCard[]> {
  return fetchTagged(RELATED, { productId, categoryId, limit }, ['products'])
}

export function getFeaturedProducts(limit: number): Promise<ProductCard[]> {
  const q = `*[_type == "product" && visible == true && featured == true] | order(sortOrder asc, _createdAt desc)[0...$limit]${CARD}`
  return fetchTagged(q, { limit }, ['products'])
}

export function getNewProducts(limit: number): Promise<ProductCard[]> {
  const q = `*[_type == "product" && visible == true && isNew == true] | order(_createdAt desc)[0...$limit]${CARD}`
  return fetchTagged(q, { limit }, ['products'])
}

export async function searchProducts(q: string): Promise<ProductCard[]> {
  // shortcut: filters every visible product in memory; switch to a GROQ match query when the catalog passes ~500 products.
  const all = await fetchTagged<ProductCard[]>(SEARCHABLE_PRODUCTS, {}, ['products'])
  return filterProductsInMemory(all, q)
}

export function getCategories(): Promise<Category[]> {
  return fetchTagged(CATEGORIES, {}, ['categories'])
}

export function getCategoryBySlug(slug: string): Promise<Category | null> {
  return fetchTagged(CATEGORY_BY_SLUG, { slug }, ['categories'])
}

export function getBanners(): Promise<Banner[]> {
  return fetchTagged(BANNERS, {}, ['banners'])
}

export async function getSettings(): Promise<SiteSettings> {
  const s = (await fetchTagged<SiteSettings | null>(SETTINGS, {}, ['settings'])) ?? { shopName: 'Elvano' }
  // No Zalo link typed: the hotline is usually the shop's Zalo number too.
  return { ...s, zaloUrl: s.zaloUrl || zaloFromPhone(s.hotline) }
}

export function getAbout(): Promise<AboutPage | null> {
  return fetchTagged(ABOUT, {}, ['about'])
}

export function getPosts(page: number, perPage = 12): Promise<{ items: PostCard[]; total: number }> {
  const from = (page - 1) * perPage
  return fetchTagged(POSTS_PAGE, { from, to: from + perPage }, ['posts'])
}

export function getPostBySlug(slug: string): Promise<Post | null> {
  return fetchTagged(POST_BY_SLUG, { slug }, ['posts', `post:${slug}`, 'products'])
}

export function getLatestPosts(limit: number, excludeId = ''): Promise<PostCard[]> {
  return fetchTagged(LATEST_POSTS, { limit, excludeId }, ['posts'])
}

export function getSitemapEntries(): Promise<{ products: SitemapEntry[]; posts: SitemapEntry[]; categories: SitemapEntry[] }> {
  return fetchTagged(SITEMAP, {}, ['products', 'posts', 'categories'])
}
