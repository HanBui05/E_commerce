import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRightIcon } from '@/components/site/Icons'
import { ProductCard } from '@/components/site/ProductCard'
import { RichText } from '@/components/site/RichText'
import { SanityImg } from '@/components/site/SanityImg'
import { readingMinutes } from '@/lib/format'
import { imageUrl, ogImageUrl } from '@/lib/image'
import { portableTextToPlain } from '@/lib/richtext/plain'
import { getLatestPosts, getPostBySlug, getSettings, getSitemapEntries } from '@/lib/sanity/queries'

const dateFmt = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

export async function generateStaticParams() {
  const { posts } = await getSitemapEntries()
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: '__placeholder__' }]
}

export async function generateMetadata({ params }: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const post = await getPostBySlug((await params).slug)
  if (!post) return {}
  const description = post.seoDescription || post.excerpt || portableTextToPlain(post.content ?? []).slice(0, 160)
  return {
    title: post.seoTitle || post.title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.seoTitle || post.title,
      description,
      publishedTime: post.publishedAt,
      images: post.coverImage ? [{ url: ogImageUrl(post.coverImage), width: 1200, height: 630 }] : [],
    },
  }
}

export default async function PostPage({ params }: PageProps<'/blog/[slug]'>) {
  const [post, settings] = await Promise.all([getPostBySlug((await params).slug), getSettings()])
  if (!post) notFound()
  const others = await getLatestPosts(3, post._id)
  const text = portableTextToPlain(post.content ?? [])
  const minutes = readingMinutes(text ? text.split(' ').length : 0)
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    datePublished: post.publishedAt,
    dateModified: post._updatedAt,
    image: post.coverImage ? [imageUrl(post.coverImage, { width: 1200, aspect: 16 / 9 })] : undefined,
    author: { '@type': 'Organization', name: settings.shopName },
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
  }

  return (
    <article className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <div className="mx-auto max-w-3xl">
        <nav aria-label="Đường dẫn" className="mb-5 text-xs text-ink-3">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-ink">Trang chủ</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/blog" className="hover:text-ink">Kiến thức</Link></li>
          </ol>
        </nav>

        <header>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-3 tabular-nums">
            <time dateTime={post.publishedAt}>{dateFmt.format(new Date(post.publishedAt))}</time>
            <span aria-hidden="true">·</span>
            <span>{minutes} phút đọc</span>
          </div>
          <h1 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-3xl lg:text-[2.25rem]">
            {post.title}
          </h1>
          {post.excerpt && <p className="mt-4 text-base leading-relaxed text-ink-2 sm:text-lg">{post.excerpt}</p>}
        </header>
      </div>

      {post.coverImage && (
        <div className="mx-auto mt-8 max-w-4xl overflow-hidden rounded-2xl bg-surface-2">
          <SanityImg
            image={post.coverImage}
            aspect={16 / 9}
            width={1600}
            sizes="(min-width: 1024px) 900px, 100vw"
            priority
            className="h-auto w-full object-cover"
          />
        </div>
      )}

      <div className="mx-auto mt-10 max-w-2xl">
        <RichText value={post.content} />
      </div>

      {post.relatedProducts.length > 0 && (
        <section aria-labelledby="sp-trong-bai" className="mt-16 border-t border-border pt-12">
          <div className="mb-7 flex items-baseline justify-between gap-4">
            <h2 id="sp-trong-bai" className="font-display text-xl font-semibold tracking-[-0.015em] text-ink sm:text-2xl">
              Sản phẩm trong bài viết
            </h2>
            <Link href="/san-pham" className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-accent">
              <span>Xem tất cả</span>
              <ArrowRightIcon size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-4 lg:gap-x-6">
            {post.relatedProducts.map((p) => (
              <li key={p._id}>
                <ProductCard product={p} sizes="(min-width: 768px) 25vw, 50vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {others.length > 0 && (
        <section aria-labelledby="bai-khac" className="mt-16 border-t border-border pt-12">
          <div className="mb-7 flex items-baseline justify-between gap-4">
            <h2 id="bai-khac" className="font-display text-xl font-semibold tracking-[-0.015em] text-ink sm:text-2xl">
              Bài viết khác
            </h2>
            <Link href="/blog" className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-accent">
              <span>Tất cả bài viết</span>
              <ArrowRightIcon size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {others.map((p) => (
              <Link
                key={p._id}
                href={`/blog/${p.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-border bg-white p-5 transition-all hover:border-border-strong hover:bg-surface/60"
              >
                <div>
                  <time dateTime={p.publishedAt} className="text-xs font-medium text-ink-3 tabular-nums">
                    {dateFmt.format(new Date(p.publishedAt))}
                  </time>
                  <h3 className="mt-2 font-display text-base font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                    {p.title}
                  </h3>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-ink">
                  <span>Đọc tiếp</span>
                  <ArrowRightIcon size={14} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
