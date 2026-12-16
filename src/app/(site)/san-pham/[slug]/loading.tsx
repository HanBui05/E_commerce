// Shown instantly while a product not prerendered at build time loads (keeps navigation instant).
export default function Loading() {
  return (
    <div className="mx-auto grid max-w-[1320px] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-12" aria-label="Đang tải sản phẩm">
      <div className="aspect-[4/5] w-full rounded-xl skeleton-shimmer" />
      <div className="flex flex-col gap-4">
        <div className="h-9 w-3/4 rounded-lg skeleton-shimmer" />
        <div className="h-7 w-1/3 rounded-lg skeleton-shimmer" />
        <div className="h-12 w-full rounded-lg skeleton-shimmer" />
        <div className="h-12 w-full rounded-lg skeleton-shimmer" />
      </div>
    </div>
  )
}
