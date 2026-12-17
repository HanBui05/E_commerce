import type { Metadata } from 'next'
import Link from 'next/link'
import { HeroBanner } from '@/components/site/HeroBanner'
import { ArrowRightIcon, ArrowUpRightIcon, ShopeeMark, TikTokMark } from '@/components/site/Icons'
import { Reveal } from '@/components/site/Motion'
import { ProductCard } from '@/components/site/ProductCard'
import { SanityImg } from '@/components/site/SanityImg'
import { ogImageUrl } from '@/lib/image'
import { getBanners, getCategories, getFeaturedProducts, getLatestPosts, getNewProducts, getSettings } from '@/lib/sanity/queries'

export async function generateMetadata(): Promise<Metadata> {
  const [settings, banners] = await Promise.all([getSettings(), getBanners()])
  const description = 'Thắt lưng và ví da nam. Xem chi tiết từng mẫu, bảng chọn size và đặt mua chính hãng qua Shopee, TikTok Shop.'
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

const STANDARDS = [
  {
    step: '01',
    title: 'Thông số rõ ràng từng mẫu',
    body: 'Ảnh chụp nhiều góc, ghi rõ bản dây, chất liệu da, kiểu khóa và cách đóng gói trước khi bạn quyết định.',
  },
  {
    step: '02',
    title: 'Bảng chọn size chuẩn vòng eo',
    body: 'Quy đổi trực tiếp từ số đo vòng eo sang chiều dài dây phù hợp, hạn chế tối đa tình trạng mua nhầm cỡ.',
  },
  {
    step: '03',
    title: 'Sẵn hộp quà chỉnh chu',
    body: 'Từng mẫu thắt lưng và ví da đều có hộp đựng gọn gàng — tiện dùng hằng ngày hoặc biếu tặng.',
  },
  {
    step: '04',
    title: 'Đặt mua nhanh qua sàn quen thuộc',
    body: 'Chuyển thẳng tới đúng sản phẩm trên Shopee hoặc TikTok Shop để áp mã vận chuyển và thanh toán an tâm.',
  },
]

export default async function HomePage() {
  const [banners, featured, fresh, categories, posts, settings] = await Promise.all([
    getBanners(),
    getFeaturedProducts(8),
    getNewProducts(8),
    getCategories(),
    getLatestPosts(3),
    getSettings(),
  ])

  return (
    <>
      <HeroBanner banners={banners} shopName={settings.shopName} categories={categories} />

      {/* Visual category shortcuts */}
      {categories.length > 0 && (
        <section aria-labelledby="danh-muc" className="mx-auto max-w-[1320px] px-4 pt-12 sm:px-6 lg:px-8 lg:pt-16">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 id="danh-muc" className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-[1.75rem]">
              Danh mục sản phẩm
            </h2>
            <Link
              href="/san-pham"
              className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-ink-2 transition-colors hover:text-ink"
            >
              <span>Tất cả sản phẩm</span>
              <ArrowRightIcon size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className={`grid grid-cols-1 gap-4 lg:gap-5 ${[2, 4].includes(categories.length) ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
            {categories.map((c, i) => (
              <Reveal key={c._id} delay={i * 110}>
                <Link
                  href={`/danh-muc/${c.slug}`}
                  className="group relative block overflow-hidden rounded-xl bg-surface-2"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden sm:aspect-[4/3] lg:aspect-[16/10]">
                    {c.image ? (
                      <SanityImg
                        image={c.image}
                        aspect={16 / 10}
                        width={900}
                        sizes="(min-width: 640px) 50vw, 100vw"
                        alt={c.name}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-[#5a3a24] to-[#24170f]" />
                    )}
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent transition-opacity duration-300 group-hover:from-ink/85" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                    <div>
                      <h3 className="font-display text-xl font-semibold tracking-[-0.01em] text-white sm:text-2xl">
                        {c.name}
                      </h3>
                      {c.description ? (
                        <p className="mt-1 line-clamp-1 text-xs text-white/75">{c.description}</p>
                      ) : (
                        <p className="mt-1 text-xs text-white/75">Xem bộ sưu tập</p>
                      )}
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-xs transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-white group-hover:text-ink">
                      <ArrowRightIcon size={16} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Featured products */}
      {featured.length > 0 && (
        <section aria-labelledby="noi-bat" className="mx-auto max-w-[1320px] px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h2 id="noi-bat" className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-[1.75rem]">
                Sản phẩm nổi bật
              </h2>
              <p className="mt-1 text-sm text-ink-2">Những mẫu thắt lưng, ví da và hộp quà được chọn mua nhiều nhất</p>
            </div>
            <Link
              href="/san-pham?sap_xep=noi-bat"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-accent"
            >
              <span>Xem tất cả</span>
              <ArrowRightIcon size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
            {featured.map((p, i) => (
              <Reveal key={p._id} delay={(i % 4) * 90}>
                <ProductCard
                  product={p}
                  priority={i < 4}
                  sizes="(min-width: 1024px) 25vw, 50vw"
                />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Practical buying confidence & craft standards */}
      <section aria-labelledby="tieu-chuan" className="mt-16 border-y border-border bg-surface lg:mt-24">
        <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <Reveal className="lg:col-span-5">
              <h2 id="tieu-chuan" className="font-display text-2xl font-semibold leading-snug tracking-[-0.015em] text-ink sm:text-[1.75rem]">
                Minh bạch trước khi đặt mua trên sàn
              </h2>
              <p className="mt-3.5 text-sm leading-relaxed text-ink-2 sm:text-[0.95rem]">
                Khi mua đồ da online, điều khách hàng quan tâm nhất là chất da, độ rộng bản dây, hộp quà và cách chọn đúng chiều dài. Trang giới thiệu này tổng hợp đầy đủ thông tin từng mẫu để bạn yên tâm trước khi chốt đơn.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/gioi-thieu" className="btn btn-primary h-11 px-5 text-sm">
                  Tìm hiểu về chúng tôi
                </Link>
                {settings.zaloUrl && (
                  <a
                    href={settings.zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary h-11 px-5 text-sm"
                  >
                    Tư vấn size qua Zalo
                    <ArrowUpRightIcon size={15} />
                  </a>
                )}
              </div>
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {STANDARDS.map((item, i) => (
                <Reveal key={item.step} delay={i * 100}>
                  <div className="h-full rounded-xl border border-border bg-white p-5 transition-colors hover:border-border-strong sm:p-6">
                    <span className="inline-block text-xs font-medium text-ink-3 tabular-nums">
                      {item.step}
                    </span>
                    <h3 className="mt-2 font-display text-base font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-2">{item.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* New arrivals */}
      {fresh.length > 0 && (
        <section aria-labelledby="hang-moi" className="mx-auto max-w-[1320px] pt-16 lg:px-8 lg:pt-24">
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4 px-4 sm:px-6 lg:px-0">
            <div>
              <h2 id="hang-moi" className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-[1.75rem]">
                Hàng mới về
              </h2>
              <p className="mt-1 text-sm text-ink-2">Các mẫu vừa lên kệ trên gian hàng chính hãng</p>
            </div>
            <Link
              href="/san-pham?sap_xep=moi-nhat"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-accent"
            >
              <span>Xem hàng mới</span>
              <ArrowRightIcon size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* One reveal for the whole strip: per-card reveals leave swiped-in cards blank on phones. */}
          <Reveal>
            <div className="no-scrollbar flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto [contain:paint] px-4 pb-2 sm:scroll-px-6 sm:px-6 lg:grid lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10 lg:overflow-visible lg:px-0">
              {fresh.map((p) => (
                <div key={p._id} className="w-[68%] shrink-0 snap-start sm:w-[42%] lg:w-auto">
                  <ProductCard product={p} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 42vw, 68vw" />
                </div>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {/* Official sales channels */}
      {(settings.shopeeShopUrl || settings.tiktokShopUrl) && (
        <section aria-labelledby="mua-o-dau" className="mx-auto max-w-[1320px] px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <Reveal>
            <div className="mb-6">
              <h2 id="mua-o-dau" className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-[1.75rem]">
                Đặt mua chính hãng trên sàn
              </h2>
              <p className="mt-1 text-sm text-ink-2">Chọn gian hàng phù hợp để áp mã giảm giá và theo dõi đơn hàng</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:gap-6">
              {settings.shopeeShopUrl && (
                <a
                  href={settings.shopeeShopUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start justify-between gap-5 rounded-2xl border border-border bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-shopee/50 hover:shadow-[0_12px_32px_-16px_rgb(212_56_25/0.25)] sm:p-7"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-shopee/10 text-shopee transition-colors group-hover:bg-shopee group-hover:text-white">
                      <ShopeeMark size={22} />
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold text-ink sm:text-xl">
                        Gian hàng Shopee
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                        Áp mã giảm giá sàn, freeship Xtra và kiểm tra đánh giá thực tế từ khách hàng đã mua.
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-shopee">
                        <span>Truy cập gian hàng</span>
                        <ArrowUpRightIcon size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </a>
              )}

              {settings.tiktokShopUrl && (
                <a
                  href={settings.tiktokShopUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start justify-between gap-5 rounded-2xl border border-border bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/50 hover:shadow-[0_12px_32px_-16px_rgb(18_19_22/0.22)] sm:p-7"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ink/8 text-ink transition-colors group-hover:bg-ink group-hover:text-white">
                      <TikTokMark size={22} />
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold text-ink sm:text-xl">
                        Gian hàng TikTok Shop
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                        Xem video thực tế bề mặt da, khóa thắt lưng và săn voucher trực tiếp trên ứng dụng TikTok.
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ink">
                        <span>Truy cập gian hàng</span>
                        <ArrowUpRightIcon size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </a>
              )}
            </div>
          </Reveal>
        </section>
      )}

      {/* Latest blog posts */}
      {posts.length > 0 && (
        <section aria-labelledby="bai-viet" className="mx-auto max-w-[1320px] px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h2 id="bai-viet" className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-[1.75rem]">
                Kiến thức &amp; bảo quản đồ da
              </h2>
              <p className="mt-1 text-sm text-ink-2">Mẹo phân biệt chất liệu da thật, chọn size và giữ phụ kiện bền đẹp</p>
            </div>
            <Link
              href="/blog"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-accent"
            >
              <span>Xem tất cả bài viết</span>
              <ArrowRightIcon size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3 lg:gap-7">
            {posts.map((p, i) => (
              <Reveal key={p._id} delay={i * 70}>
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
                        sizes="(min-width: 768px) 33vw, 100vw"
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <time dateTime={p.publishedAt} className="text-xs font-medium text-ink-3 tabular-nums">
                      {dateFmt.format(new Date(p.publishedAt))}
                    </time>
                    <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                      {p.title}
                    </h3>
                    {p.excerpt && (
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-2">{p.excerpt}</p>
                    )}
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-ink">
                      <span>Đọc tiếp</span>
                      <ArrowRightIcon size={14} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
