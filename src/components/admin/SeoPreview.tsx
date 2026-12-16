export function SeoPreview({ title, description, path }: { title: string; description: string; path: string }) {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  return (
    <div className="border border-ink/15 bg-white p-4" aria-label="Xem trước trên Google">
      <p className="text-xs text-ink-2">{site.replace(/^https?:\/\//, '')}{path}</p>
      <p className="text-lg text-[#1a0dab]">{(title || 'Tiêu đề trang').slice(0, 70)}</p>
      <p className="text-sm text-ink-2">{(description || 'Mô tả ngắn hiện dưới tiêu đề trên Google.').slice(0, 160)}</p>
    </div>
  )
}
