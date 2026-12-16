import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { Pagination } from '@/components/site/catalog/Pagination'
import { SanityImg } from '@/components/site/SanityImg'
import { getPosts } from '@/lib/sanity/queries'

export const metadata: Metadata = { title: 'Blog', description: 'Kiến thức chọn và bảo quản thắt lưng, ví da.', alternates: { canonical: '/blog' } }

const PER_PAGE = 12
const dateFmt = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

export default function BlogPage({ searchParams }: PageProps<'/blog'>) {
  return (
    <div className="mx-auto max-w-[1360px] px-5 py-12 md:px-10">
      <h1 className="mb-10 font-display text-5xl tracking-tight">Blog</h1>
      <Suspense fallback={<p>Đang tải…</p>}>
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
  if (items.length === 0) return <p>Chưa có bài viết nào.</p>
  return (
    <>
      <ul className="grid gap-10 md:grid-cols-3 md:gap-6">
        {items.map((p) => (
          <li key={p._id}>
            <Link href={`/blog/${p.slug}`} className="group flex flex-col gap-3">
              {p.coverImage && <SanityImg image={p.coverImage} aspect={16 / 10} width={800} sizes="(min-width: 768px) 33vw, 100vw" alt="" />}
              <p className="stamp text-ink-2">{dateFmt.format(new Date(p.publishedAt))}</p>
              <h2 className="font-display text-2xl leading-snug group-hover:underline">{p.title}</h2>
              {p.excerpt && <p className="text-sm text-ink-2">{p.excerpt}</p>}
            </Link>
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={Math.ceil(total / PER_PAGE)} basePath="/blog" params={{}} />
    </>
  )
}
