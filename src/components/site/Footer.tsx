import Link from 'next/link'
import type { Category, SiteSettings } from '@/lib/sanity/types'

type Props = { settings: SiteSettings; categories: Category[] }

export function Footer({ settings, categories }: Props) {
  return (
    <footer className="mt-24 bg-ink text-stone">
      <div className="stitch" />
      <div className="mx-auto grid max-w-[1360px] gap-12 px-5 py-16 md:grid-cols-12 md:px-10">
        <div className="md:col-span-5">
          <p className="font-display text-4xl leading-none">{settings.shopName}</p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-stone/75">
            Đặt mua chính hãng qua gian hàng Shopee và TikTok Shop. Cần tư vấn size hoặc mua sỉ, nhắn Zalo cho chúng tôi.
          </p>
        </div>
        <nav aria-label="Sản phẩm" className="flex flex-col gap-3 text-sm md:col-span-2">
          <p className="stamp text-brass">Sản phẩm</p>
          {categories.map((c) => (
            <Link key={c._id} href={`/danh-muc/${c.slug}`} className="hover:underline">
              {c.name}
            </Link>
          ))}
          <Link href="/blog" className="hover:underline">Blog</Link>
        </nav>
        <div className="flex flex-col gap-3 text-sm md:col-span-2">
          <p className="stamp text-brass">Mua ở đâu</p>
          {settings.shopeeShopUrl && <a href={settings.shopeeShopUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">Gian hàng Shopee</a>}
          {settings.tiktokShopUrl && <a href={settings.tiktokShopUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">Gian hàng TikTok Shop</a>}
          {settings.facebookUrl && <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">Facebook</a>}
        </div>
        <div className="flex flex-col gap-3 text-sm text-stone/85 md:col-span-3">
          <p className="stamp text-brass">Liên hệ</p>
          {settings.hotline && <p>Hotline / Zalo: {settings.hotline}</p>}
          {settings.address && <p>{settings.address}</p>}
          {settings.email && <p>{settings.email}</p>}
          <Link href="/gioi-thieu" className="hover:underline">Giới thiệu</Link>
        </div>
      </div>
      <p className="mx-auto max-w-[1360px] border-t border-stone/15 px-5 py-6 text-xs text-stone/60 md:px-10">
        © {settings.shopName}
      </p>
    </footer>
  )
}
