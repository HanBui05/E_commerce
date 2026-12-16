// Shown instantly while a post not prerendered at build time loads (keeps navigation instant).
export default function Loading() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8 sm:px-6 lg:py-12" aria-label="Đang tải bài viết">
      <div className="h-10 w-5/6 rounded-lg skeleton-shimmer" />
      <div className="aspect-[16/9] w-full rounded-xl skeleton-shimmer" />
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-4 w-full rounded skeleton-shimmer" />
      ))}
    </div>
  )
}
