import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="rounded-md bg-surface px-3 py-1 text-xs font-semibold tracking-wider text-ink-3">404</span>
      <h1 className="mt-4 font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
        Không tìm thấy trang này
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-2">
        Sản phẩm hoặc đường dẫn bạn truy cập có thể đã tạm ẩn hoặc thay đổi. Bạn có thể quay về trang chủ hoặc duyệt toàn bộ danh mục hiện có.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary h-11 px-5 text-sm">
          Về trang chủ
        </Link>
        <Link href="/san-pham" className="btn btn-secondary h-11 px-5 text-sm">
          Xem sản phẩm
        </Link>
      </div>
    </div>
  )
}
