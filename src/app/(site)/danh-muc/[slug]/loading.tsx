import { CatalogSkeleton } from '@/components/site/catalog/CatalogView'

// Shown instantly while a category not prerendered at build time loads (keeps navigation instant).
export default function Loading() {
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-8 h-10 w-1/2 rounded-lg skeleton-shimmer" />
      <CatalogSkeleton />
    </div>
  )
}
