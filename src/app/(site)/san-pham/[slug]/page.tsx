import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Price } from '@/components/site/Price'
import { ProductCard } from '@/components/site/ProductCard'
import { RichText } from '@/components/site/RichText'
import { BuyButtons } from '@/components/site/product/BuyButtons'
import { Gallery } from '@/components/site/product/Gallery'
import { MobileBuyBar } from '@/components/site/product/MobileBuyBar'
import { SizeGuide } from '@/components/site/product/SizeGuide'
import { VariantPicker } from '@/components/site/product/VariantPicker'
import { buyLinks } from '@/lib/buy-links'
import { ogImageUrl, imageUrl } from '@/lib/image'
import { getProductBySlug, getRelatedProducts, getSettings, getSitemapEntries } from '@/lib/sanity/queries'
import type { PortableText } from '@/lib/sanity/types'

export async function generateStaticParams() {
  const { products } = await getSitemapEntries()
  // Cache Components needs at least one param; the placeholder renders notFound().
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: '__placeholder__' }]
}

function plainText(blocks?: PortableText): string {
  return (blocks ?? [])
    .map((b) => (Array.isArray(b.children) ? (b.children as { text?: string }[]).map((c) => c.text ?? '').join('') : ''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export async function generateMetadata({ params }: PageProps<'/san-pham/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSettings()])
  if (!product) return {}
  const description = product.seoDescription || plainText(product.description).slice(0, 160)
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

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      sku: product.sku,
      image: product.images.slice(0, 4).map((img) => imageUrl(img, { width: 1200, aspect: 4 / 5 })),
      description: plainText(product.description),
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
      <div className="mx-auto max-w-[1360px] px-5 pb-28 pt-6 md:px-10 lg:pb-0">
        <nav aria-label="Đường dẫn" className="mb-6 text-sm text-ink-2">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:underline">Trang chủ</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href={`/danh-muc/${product.category.slug}`} className="hover:underline">{product.category.name}</Link></li>
          </ol>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Gallery images={product.images} name={product.name} />
          </div>

          <div className="flex flex-col gap-7 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
            <div className="flex flex-col gap-4">
              {product.sku && <p className="stamp text-ink-2">Mã {product.sku}</p>}
              <h1 className="font-display text-4xl leading-[1.05] tracking-tight md:text-5xl">{product.name}</h1>
              <Price price={product.price} compareAt={product.compareAtPrice} size="lg" showNote />
            </div>
            <div className="stitch" />
            <VariantPicker colors={product.colors} sizes={product.sizes} />
            {showSizeGuide && <SizeGuide rows={settings.sizeGuide!} />}
            <div className="hidden lg:block">
              <BuyButtons links={links} sku={product.sku} zaloUrl={settings.zaloUrl} hotline={settings.hotline} />
            </div>
            {product.specs && product.specs.length > 0 && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-8 text-sm">
                {product.specs.map((s) => (
                  <div key={s.label} className="contents">
                    <dt className="border-t border-ink/10 py-3 text-ink-2">{s.label}</dt>
                    <dd className="border-t border-ink/10 py-3 font-medium">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>

        {product.description && product.description.length > 0 && (
          <section aria-labelledby="mo-ta" className="mt-20 grid gap-6 md:grid-cols-12">
            <h2 id="mo-ta" className="stamp text-ink-2 md:col-span-3">Mô tả</h2>
            <div className="max-w-2xl md:col-span-8">
              <RichText value={product.description} />
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section aria-labelledby="lien-quan" className="mt-24">
            <h2 id="lien-quan" className="mb-10 font-display text-4xl tracking-tight md:text-5xl">Có thể bạn thích</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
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
