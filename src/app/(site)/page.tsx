import type { Metadata } from 'next'
import Link from 'next/link'
import { ProductCard } from '@/components/site/ProductCard'
import { SanityImg } from '@/components/site/SanityImg'
import { imageUrl, ogImageUrl } from '@/lib/image'
import { getBanners, getCategories, getFeaturedProducts, getLatestPosts, getNewProducts, getSettings } from '@/lib/sanity/queries'

export async function generateMetadata(): Promise<Metadata> {
  const [settings, banners] = await Promise.all([getSettings(), getBanners()])
  const description = 'Thắt lưng và ví da. Xem chi tiết từng mẫu, đặt mua chính hãng qua Shopee và TikTok Shop.'
  return {
    title: settings.shopName,
    description,
    openGraph: {
      title: settings.shopName,
      description,
      images: banners[0] ? [{ url: ogImageUrl(banners[0].imageDesktop), width: 1200, height: 630 }] : [],
    },
  }
}

const dateFmt = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

export default async function HomePage() {
  const [banners, featured, fresh, categories, posts, settings] = await Promise.all([
    getBanners(),
    getFeaturedProducts(5),
    getNewProducts(8),
    getCategories(),
    getLatestPosts(3),
    getSettings(),
  ])
  const hero = banners[0]

  return (
    <>
      {/* Hero: full-bleed photo, headline set over the bottom edge */}
      <section className="relative">
        {hero ? (
          <Link href={hero.link || '/san-pham'} aria-label={hero.alt} className="block">
            <picture>
              <source media="(min-width: 768px)" srcSet={imageUrl(hero.imageDesktop, { width: 1920, aspect: 1920 / 800 })} />
              <img
                src={imageUrl(hero.imageMobile, { width: 900, aspect: 3 / 4 })}
                alt={hero.alt}
                fetchPriority="high"
                className="aspect-[3/4] w-full object-cover md:aspect-[1920/800]"
              />
            </picture>
          </Link>
        ) : (
          <div className="aspect-[3/4] w-full bg-ink md:aspect-[1920/800]" />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-[1360px] px-5 pb-8 md:px-10 md:pb-14">
          <p className="stamp mb-4 inline-block bg-stone px-3 py-2 text-ink">{settings.shopName}</p>
          <h1 className="max-w-3xl font-display text-5xl leading-[0.95] tracking-tight text-stone [text-shadow:0_1px_24px_rgb(0_0_0/0.35)] md:text-8xl">
            Thắt lưng &amp; ví da <em className="font-normal">dành cho mỗi ngày</em>
          </h1>
        </div>
      </section>

      {/* Featured: editorial grid, first item large */}
      {featured.length > 0 && (
        <section aria-labelledby="noi-bat" className="mx-auto max-w-[1360px] px-5 pt-20 md:px-10 md:pt-28">
          <div className="mb-10 flex items-end justify-between gap-6">
            <h2 id="noi-bat" className="font-display text-4xl tracking-tight md:text-6xl">Được chọn nhiều</h2>
            <Link href="/san-pham" className="shrink-0 text-sm font-semibold underline decoration-brass decoration-2 underline-offset-[6px]">
              Tất cả sản phẩm
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-12 md:gap-x-6">
            {featured.map((p, i) => (
              <div key={p._id} className={i === 0 ? 'col-span-2 md:col-span-6 md:row-span-2' : 'md:col-span-3'}>
                <ProductCard
                  product={p}
                  large={i === 0}
                  priority={i === 0}
                  sizes={i === 0 ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 25vw, 50vw'}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Categories as a typographic list */}
      {categories.length > 0 && (
        <section aria-labelledby="danh-muc" className="mx-auto max-w-[1360px] px-5 pt-24 md:px-10 md:pt-32">
          <h2 id="danh-muc" className="stamp mb-6 text-ink-2">Danh mục</h2>
          <div className="stitch" />
          <ul>
            {categories.map((c, i) => (
              <li key={c._id}>
                <Link href={`/danh-muc/${c.slug}`} className="group relative flex items-center justify-between gap-6 py-6 md:py-8">
                  <span className="flex items-baseline gap-5">
                    <span className="stamp text-ink-2">{String(i + 1).padStart(2, '0')}</span>
                    <span className="font-display text-4xl tracking-tight transition-colors group-hover:text-oxblood md:text-7xl">{c.name}</span>
                  </span>
                  {c.image && (
                    <span className="pointer-events-none hidden w-40 opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block">
                      <SanityImg image={c.image} aspect={4 / 5} width={320} sizes="160px" alt="" />
                    </span>
                  )}
                  <span aria-hidden="true" className="text-2xl md:hidden">→</span>
                </Link>
                <div className="stitch" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* New arrivals: swipe row on phones */}
      {fresh.length > 0 && (
        <section aria-labelledby="hang-moi" className="mx-auto max-w-[1360px] pt-24 md:px-10 md:pt-32">
          <h2 id="hang-moi" className="mb-10 px-5 font-display text-4xl tracking-tight md:px-0 md:text-6xl">Hàng mới về</h2>
          <div className="flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0">
            {fresh.map((p) => (
              <div key={p._id} className="w-[68%] shrink-0 snap-start md:w-auto">
                <ProductCard product={p} sizes="(min-width: 768px) 25vw, 68vw" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Brand story */}
      <section className="mt-24 bg-ink text-stone md:mt-32">
        <div className="mx-auto grid max-w-[1360px] gap-10 px-5 py-20 md:grid-cols-12 md:px-10 md:py-28">
          <p className="stamp text-brass md:col-span-3">Chất liệu</p>
          <div className="md:col-span-8">
            <p className="font-display text-3xl leading-tight md:text-5xl">
              [Câu chuyện chất liệu và nguồn hàng do khách hàng cung cấp: da gì, nhập từ đâu, kiểm tra thế nào.]
            </p>
            <Link href="/gioi-thieu" className="btn btn-ghost mt-10 border-stone text-stone hover:bg-stone hover:text-ink">
              Về chúng tôi
            </Link>
          </div>
        </div>
      </section>

      {/* Latest posts */}
      {posts.length > 0 && (
        <section aria-labelledby="bai-viet" className="mx-auto max-w-[1360px] px-5 pt-24 md:px-10 md:pt-32">
          <div className="mb-10 flex items-end justify-between gap-6">
            <h2 id="bai-viet" className="font-display text-4xl tracking-tight md:text-6xl">Bài viết mới</h2>
            <Link href="/blog" className="shrink-0 text-sm font-semibold underline decoration-brass decoration-2 underline-offset-[6px]">
              Xem blog
            </Link>
          </div>
          <div className="grid gap-10 md:grid-cols-3 md:gap-6">
            {posts.map((p) => (
              <Link key={p._id} href={`/blog/${p.slug}`} className="group flex flex-col gap-4">
                {p.coverImage && (
                  <div className="bg-stone-2 p-2">
                    <SanityImg image={p.coverImage} aspect={16 / 10} width={800} sizes="(min-width: 768px) 33vw, 100vw" alt="" />
                  </div>
                )}
                <p className="stamp text-ink-2">{dateFmt.format(new Date(p.publishedAt))}</p>
                <h3 className="font-display text-2xl leading-snug decoration-oxblood decoration-2 underline-offset-4 group-hover:underline">{p.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Where to buy */}
      {(settings.shopeeShopUrl || settings.tiktokShopUrl) && (
        <section aria-labelledby="mua-o-dau" className="mx-auto max-w-[1360px] px-5 pt-24 md:px-10 md:pt-32">
          <h2 id="mua-o-dau" className="stamp mb-6 text-ink-2">Đặt mua chính hãng</h2>
          <div className="stitch" />
          <div className="grid md:grid-cols-2">
            {settings.shopeeShopUrl && (
              <a href={settings.shopeeShopUrl} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-6 py-8 md:pr-10">
                <span className="font-display text-4xl tracking-tight group-hover:text-oxblood md:text-6xl">Shopee</span>
                <span aria-hidden="true" className="text-3xl">↗</span>
              </a>
            )}
            {settings.tiktokShopUrl && (
              <a href={settings.tiktokShopUrl} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-6 border-t-0 py-8 md:pl-10">
                <span className="font-display text-4xl tracking-tight group-hover:text-oxblood md:text-6xl">TikTok Shop</span>
                <span aria-hidden="true" className="text-3xl">↗</span>
              </a>
            )}
          </div>
          <div className="stitch" />
        </section>
      )}
    </>
  )
}
