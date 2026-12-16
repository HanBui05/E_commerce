export function SeoPreview({ title, description, path }: { title: string; description: string; path: string }) {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  return (
    <div className="rounded-xl border border-border bg-surface/60 p-4" aria-label="Xem trước trên Google">
      <p className="mb-1 text-xs font-medium text-ink-3">Xem trước kết quả Google</p>
      <p className="text-xs text-ink-2">{site.replace(/^https?:\/\//, '')}{path}</p>
      <p className="mt-0.5 text-base font-medium text-[#1a0dab]">{(title || 'Tiêu đề trang').slice(0, 70)}</p>
      <p className="mt-0.5 text-xs leading-relaxed text-ink-2">{(description || 'Mô tả ngắn hiện dưới tiêu đề trên Google.').slice(0, 160)}</p>
    </div>
  )
}
