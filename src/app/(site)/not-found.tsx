import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-5 py-24">
      <p className="stamp text-ink-2">Lỗi 404</p>
      <h1 className="font-display text-5xl tracking-tight">Không tìm thấy trang</h1>
      <p>Trang bạn tìm có thể đã bị ẩn hoặc đổi đường dẫn.</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">Về trang chủ</Link>
        <Link href="/san-pham" className="btn btn-ghost">Xem sản phẩm</Link>
      </div>
    </div>
  )
}
