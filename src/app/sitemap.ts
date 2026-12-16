import type { MetadataRoute } from 'next'
import { getSitemapEntries } from '@/lib/sanity/queries'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  const { products, posts, categories } = await getSitemapEntries()
  return [
    { url: `${base}/` },
    { url: `${base}/san-pham` },
    { url: `${base}/blog` },
    { url: `${base}/gioi-thieu` },
    ...categories.map((c) => ({ url: `${base}/danh-muc/${c.slug}`, lastModified: c._updatedAt })),
    ...products.map((p) => ({ url: `${base}/san-pham/${p.slug}`, lastModified: p._updatedAt })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p._updatedAt })),
  ]
}
