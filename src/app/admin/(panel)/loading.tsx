export default function Loading() {
  return (
    <div className="flex flex-col gap-4" aria-label="Đang tải">
      <div className="h-8 w-44 rounded-lg skeleton-shimmer" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-20 rounded-xl skeleton-shimmer" />
        ))}
      </div>
      <div className="h-64 rounded-xl skeleton-shimmer" />
    </div>
  )
}
