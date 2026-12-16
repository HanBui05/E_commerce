import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { CatalogSkeleton, CatalogView } from '@/components/site/catalog/CatalogView'
import { getCategories, getCategoryBySlug } from '@/lib/sanity/queries'

export async function generateStaticParams() {
  const cats = await getCategories()
  return cats.length ? cats.map((c) => ({ slug: c.slug })) : [{ slug: '__placeholder__' }]
}

export async function generateMetadata({ params }: PageProps<'/danh-muc/[slug]'>): Promise<Metadata> {
  const category = await getCategoryBySlug((await params).slug)
  if (!category) return {}
  return { title: category.name, description: category.description || undefined, alternates: { canonical: `/danh-muc/${category.slug}` } }
}

export default async function CategoryPage({ params, searchParams }: PageProps<'/danh-muc/[slug]'>) {
  const category = await getCategoryBySlug((await params).slug)
  if (!category) notFound()
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Đường dẫn" className="mb-4 text-xs text-ink-3">
        <ol className="flex items-center gap-2">
          <li><Link href="/" className="hover:text-ink">Trang chủ</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/san-pham" className="hover:text-ink">Sản phẩm</Link></li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-ink">{category.name}</li>
        </ol>
      </nav>

      <header className="mb-8 border-b border-border pb-6">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">{category.name}</h1>
        {category.description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-2">{category.description}</p>}
      </header>

      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogView searchParams={searchParams} basePath={`/danh-muc/${category.slug}`} category={category.slug} />
      </Suspense>
    </div>
  )
}
