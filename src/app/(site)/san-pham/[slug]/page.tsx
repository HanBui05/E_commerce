import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRightIcon, CheckIcon, MessageIcon, PhoneIcon } from '@/components/site/Icons'
import { Price } from '@/components/site/Price'
import { ProductCard } from '@/components/site/ProductCard'
import { RichText } from '@/components/site/RichText'
import { BuyButtons } from '@/components/site/product/BuyButtons'
import { Gallery } from '@/components/site/product/Gallery'
import { MobileBuyBar } from '@/components/site/product/MobileBuyBar'
import { SizeGuide } from '@/components/site/product/SizeGuide'
import { VariantPicker } from '@/components/site/product/VariantPicker'
import { buyLinks } from '@/lib/buy-links'
import { imageUrl, ogImageUrl } from '@/lib/image'
import { portableTextToPlain } from '@/lib/richtext/plain'
import { getProductBySlug, getRelatedProducts, getSettings, getSitemapEntries } from '@/lib/sanity/queries'

export async function generateStaticParams() {
  const { products } = await getSitemapEntries()
  // Cache Components needs at least one param; the placeholder renders notFound().
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: '__placeholder__' }]
}

export async function generateMetadata({ params }: PageProps<'/san-pham/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSettings()])
  if (!product) return {}
  const description = product.seoDescription || portableTextToPlain(product.description ?? []).slice(0, 160)
  const title = product.seoTitle || `${product.name} | ${settings.shopName}`
  return {
    title,
    description,
    alternates: { canonical: `/san-pham/${product.slug}` },
    openGraph: {
      title,
      description,
      images: product.images[0] ? [{ url: ogImageUrl(product.images[0]), width: 1200, height: 630 }] : [],
    },
  }
}

export default async function ProductPage({ params }: PageProps<'/san-pham/[slug]'>) {
  const { slug } = await params
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSettings()])
  if (!product) notFound()
  const related = await getRelatedProducts(product._id, product.category._id)
  const links = buyLinks(product)
  const showSizeGuide = product.category.slug === 'that-lung' && (settings.sizeGuide?.length ?? 0) > 0
  const tel = settings.hotline?.replace(/[^\d+]/g, '')

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      sku: product.sku,
      image: product.images.slice(0, 4).map((img) => imageUrl(img, { width: 1200, aspect: 4 / 5 })),
      description: portableTextToPlain(product.description ?? []),
      brand: { '@type': 'Brand', name: settings.shopName },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'VND',
        price: product.price,
        availability: 'https://schema.org/InStock',
        url: `${siteUrl}/san-pham/${product.slug}`,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: `${siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: product.category.name, item: `${siteUrl}/danh-muc/${product.category.slug}` },
        { '@type': 'ListItem', position: 3, name: product.name },
      ],
    },
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <div className="mx-auto max-w-[1320px] px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-8 lg:pt-8">
        <nav aria-label="Đường dẫn" className="mb-6 text-xs text-ink-3">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-ink">Trang chủ</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href={`/danh-muc/${product.category.slug}`} className="hover:text-ink">{product.category.name}</Link></li>
            <li aria-hidden="true">/</li>
            <li className="truncate font-medium text-ink">{product.name}</li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left: Gallery */}
          <div className="lg:col-span-7">
            <Gallery images={product.images} name={product.name} />
          </div>

          {/* Right: Product Info & Buy Box */}
          <div className="flex flex-col gap-6 lg:sticky lg:top-24 lg:col-span-5">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Link
                  href={`/danh-muc/${product.category.slug}`}
                  className="rounded-md bg-surface px-2.5 py-1 font-semibold text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                >
                  {product.category.name}
                </Link>
                {product.isNew && (
                  <span className="rounded-md bg-accent-soft px-2.5 py-1 font-semibold text-accent">
                    Hàng mới
                  </span>
                )}
                {product.sku && (
                  <span className="ml-auto text-xs font-medium text-ink-3 tabular-nums">
                    Mã SP: {product.sku}
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl font-semibold leading-[1.25] tracking-[-0.015em] text-ink sm:text-[1.85rem]">
                {product.name}
              </h1>

              <div className="pt-1">
                <Price price={product.price} compareAt={product.compareAtPrice} size="lg" showNote />
              </div>
            </div>

            <hr className="border-border" />

            <VariantPicker colors={product.colors} sizes={product.sizes} />

            {showSizeGuide && <SizeGuide rows={settings.sizeGuide!} />}

            <div id="product-buy-inline" className="flex flex-col gap-3">
              <BuyButtons links={links} sku={product.sku} zaloUrl={settings.zaloUrl} hotline={settings.hotline} />

              <ul className="mt-1 flex flex-col gap-2 rounded-xl border border-border bg-surface/60 px-4 py-3 text-xs text-ink-2">
                <li className="flex items-center gap-2">
                  <CheckIcon size={14} className="shrink-0 text-success" />
                  <span>Chuyển thẳng đến sản phẩm chính hãng của shop trên sàn</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon size={14} className="shrink-0 text-success" />
                  <span>Đóng hộp chỉnh chu, sẵn sàng làm quà tặng</span>
                </li>
              </ul>

              {(settings.zaloUrl || tel) && links.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white px-4 py-3 text-xs">
                  <span className="text-ink-2">Cần tư vấn size hoặc mua sỉ?</span>
                  <div className="flex items-center gap-3">
                    {settings.zaloUrl && (
                      <a
                        href={settings.zaloUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-zalo hover:underline"
                      >
                        <MessageIcon size={14} />
                        <span>Nhắn Zalo</span>
                      </a>
                    )}
                    {tel && (
                      <a href={`tel:${tel}`} className="inline-flex items-center gap-1.5 font-semibold text-ink hover:underline">
                        <PhoneIcon size={14} />
                        <span>{settings.hotline}</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {product.specs && product.specs.length > 0 && (
              <div className="overflow-hidden rounded-xl border border-border bg-white">
                <div className="border-b border-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink">
                  Thông số sản phẩm
                </div>
                <dl className="divide-y divide-border text-sm">
                  {product.specs.map((s) => (
                    <div key={s.label} className="grid grid-cols-[120px_1fr] gap-4 px-4 py-3 sm:grid-cols-[140px_1fr]">
                      <dt className="text-ink-2">{s.label}</dt>
                      <dd className="font-medium text-ink">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {product.description && product.description.length > 0 && (
          <section aria-labelledby="mo-ta" className="mt-16 border-t border-border pt-12 lg:mt-20">
            <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-3">
                <h2 id="mo-ta" className="font-display text-xl font-semibold tracking-[-0.015em] text-ink">
                  Mô tả chi tiết
                </h2>
                <p className="mt-1 text-xs text-ink-3">Thiết kế, chất liệu &amp; hướng dẫn sử dụng</p>
              </div>
              <div className="max-w-2xl lg:col-span-8">
                <RichText value={product.description} />
              </div>
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section aria-labelledby="lien-quan" className="mt-16 border-t border-border pt-12 lg:mt-20">
            <div className="mb-8 flex items-baseline justify-between gap-4">
              <h2 id="lien-quan" className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink">
                Có thể bạn quan tâm
              </h2>
              <Link
                href={`/danh-muc/${product.category.slug}`}
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-accent"
              >
                <span>Xem thêm</span>
                <ArrowRightIcon size={15} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-4 lg:gap-x-6">
              {related.map((p) => (
                <ProductCard key={p._id} product={p} sizes="(min-width: 768px) 25vw, 50vw" />
              ))}
            </div>
          </section>
        )}
      </div>

      <MobileBuyBar links={links} price={product.price} sku={product.sku} zaloUrl={settings.zaloUrl} hotline={settings.hotline} />
    </>
  )
}
