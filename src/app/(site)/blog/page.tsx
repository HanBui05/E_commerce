import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { ArrowRightIcon } from '@/components/site/Icons'
import { Pagination } from '@/components/site/catalog/Pagination'
import { SanityImg } from '@/components/site/SanityImg'
import { getPosts } from '@/lib/sanity/queries'

export const metadata: Metadata = {
  title: 'Kiến thức đồ da',
  description: 'Kiến thức chọn da thật, đo size thắt lưng và cách bảo quản ví, thắt lưng bền đẹp.',
  alternates: { canonical: '/blog' },
}

const PER_PAGE = 12
const dateFmt = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

export default function BlogPage({ searchParams }: PageProps<'/blog'>) {
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Đường dẫn" className="mb-4 text-xs text-ink-3">
        <ol className="flex items-center gap-2">
          <li><Link href="/" className="hover:text-ink">Trang chủ</Link></li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-ink">Kiến thức</li>
        </ol>
      </nav>

      <header className="mb-10 border-b border-border pb-6">
        <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
          Kiến thức chọn &amp; bảo quản đồ da
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-2">
          Kinh nghiệm thực tế giúp bạn phân biệt chất liệu da, đo vòng eo chọn size thắt lưng chuẩn và giữ phụ kiện luôn bền đẹp.
        </p>
      </header>

      <Suspense fallback={<BlogSkeleton />}>
        <PostList searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

async function PostList({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = (await searchParams).trang
  const n = Number(Array.isArray(raw) ? raw[0] : raw)
  const page = Number.isInteger(n) && n > 1 ? n : 1
  const { items, total } = await getPosts(page, PER_PAGE)

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
        <p className="font-display text-lg font-semibold text-ink">Chưa có bài viết nào</p>
        <p className="mt-1.5 text-sm text-ink-2">Các bài hướng dẫn chọn và bảo quản đồ da sẽ sớm được cập nhật.</p>
      </div>
    )
  }

  return (
    <>
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
        {items.map((p) => (
          <li key={p._id}>
            <Link
              href={`/blog/${p.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_10px_28px_-16px_rgb(18_19_22/0.18)]"
            >
              {p.coverImage && (
                <div className="aspect-[16/10] w-full overflow-hidden bg-surface-2">
                  <SanityImg
                    image={p.coverImage}
                    aspect={16 / 10}
                    width={800}
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col p-5">
                <time dateTime={p.publishedAt} className="text-xs font-medium text-ink-3 tabular-nums">
                  {dateFmt.format(new Date(p.publishedAt))}
                </time>
                <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                  {p.title}
                </h2>
                {p.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-2">{p.excerpt}</p>}
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-ink">
                  <span>Đọc bài viết</span>
                  <ArrowRightIcon size={14} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={Math.ceil(total / PER_PAGE)} basePath="/blog" params={{}} />
    </>
  )
}

function BlogSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-border bg-white">
          <div className="aspect-[16/10] w-full skeleton-shimmer" />
          <div className="flex flex-col gap-3 p-5">
            <div className="h-3 w-24 rounded skeleton-shimmer" />
            <div className="h-5 w-4/5 rounded skeleton-shimmer" />
            <div className="h-4 w-full rounded skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  )
}
