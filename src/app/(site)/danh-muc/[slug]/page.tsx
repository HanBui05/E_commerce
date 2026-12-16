import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { CatalogView } from '@/components/site/catalog/CatalogView'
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
    <div className="mx-auto max-w-[1360px] px-5 py-12 md:px-10">
      <h1 className="mb-4 font-display text-5xl tracking-tight">{category.name}</h1>
      {category.description && <p className="mb-10 max-w-2xl text-ink-2">{category.description}</p>}
      <Suspense fallback={<p>Đang tải…</p>}>
        <CatalogView searchParams={searchParams} basePath={`/danh-muc/${category.slug}`} category={category.slug} />
      </Suspense>
    </div>
  )
}
