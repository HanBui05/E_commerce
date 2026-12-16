import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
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
    <article className="mx-auto max-w-[1360px] px-5 py-12 md:px-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header className="mx-auto max-w-3xl">
        <p className="stamp text-ink-2">
          {dateFmt.format(new Date(post.publishedAt))} · {minutes} phút đọc
        </p>
        <h1 className="mt-4 font-display text-5xl leading-tight tracking-tight">{post.title}</h1>
        {post.excerpt && <p className="mt-4 text-lg text-ink-2">{post.excerpt}</p>}
      </header>
      {post.coverImage && (
        <div className="mx-auto mt-10 max-w-5xl">
          <SanityImg image={post.coverImage} aspect={16 / 9} width={1600} sizes="(min-width: 1024px) 1024px, 100vw" priority />
        </div>
      )}
      <div className="mx-auto mt-10 max-w-2xl">
        <RichText value={post.content} />
      </div>

      {post.relatedProducts.length > 0 && (
        <section aria-labelledby="sp-trong-bai" className="mt-20">
          <h2 id="sp-trong-bai" className="mb-8 font-display text-3xl">Sản phẩm trong bài</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {post.relatedProducts.map((p) => (
              <li key={p._id}>
                <ProductCard product={p} sizes="(min-width: 768px) 25vw, 50vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {others.length > 0 && (
        <section aria-labelledby="bai-khac" className="mt-20">
          <h2 id="bai-khac" className="mb-6 font-display text-3xl">Bài viết khác</h2>
          <ul className="flex flex-col gap-3">
            {others.map((p) => (
              <li key={p._id}>
                <Link href={`/blog/${p.slug}`} className="underline underline-offset-4">{p.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}
