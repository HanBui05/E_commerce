import Link from 'next/link'
import { imageUrl } from '@/lib/image'
import type { Category, SiteSettings } from '@/lib/sanity/types'
import { ArrowUpRightIcon, ShopeeMark, TikTokMark } from './Icons'

type Props = { settings: SiteSettings; categories: Category[] }

export function Footer({ settings, categories }: Props) {
  const tel = settings.hotline?.replace(/[^\d+]/g, '')

  return (
    <footer className="mt-20 border-t border-border bg-ink text-white lg:mt-28">
      <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12 lg:gap-12">
          <div className="md:col-span-5">
            {settings.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl(settings.logo, { width: 240 })}
                alt={settings.shopName}
                className="h-8 w-auto object-contain brightness-0 invert"
              />
            ) : (
              <p className="font-display text-xl font-semibold tracking-[-0.015em] text-white">{settings.shopName}</p>
            )}
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
              Phụ kiện da nam tuyển chọn — thắt lưng và ví da. Xem chi tiết sản phẩm tại đây và đặt mua trực tiếp qua gian hàng chính hãng.
            </p>
            {(settings.shopeeShopUrl || settings.tiktokShopUrl) && (
              <div className="mt-6 flex flex-wrap gap-2.5">
                {settings.shopeeShopUrl && (
                  <a
                    href={settings.shopeeShopUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-semibold text-white transition-colors hover:border-white/35 hover:bg-white/10"
                  >
                    <ShopeeMark size={14} className="text-[#ff785a]" />
                    <span>Shopee</span>
                    <ArrowUpRightIcon size={13} className="text-white/55" />
                  </a>
                )}
                {settings.tiktokShopUrl && (
                  <a
                    href={settings.tiktokShopUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 text-xs font-semibold text-white transition-colors hover:border-white/35 hover:bg-white/10"
                  >
                    <TikTokMark size={14} />
                    <span>TikTok Shop</span>
                    <ArrowUpRightIcon size={13} className="text-white/55" />
                  </a>
                )}
              </div>
            )}
          </div>

          <nav aria-label="Danh mục sản phẩm" className="flex flex-col gap-3 text-sm md:col-span-2">
            <p className="text-sm font-medium text-white">Sản phẩm</p>
            <Link href="/san-pham" className="text-white/75 transition-colors hover:text-white">
              Tất cả sản phẩm
            </Link>
            {categories.map((c) => (
              <Link key={c._id} href={`/danh-muc/${c.slug}`} className="text-white/75 transition-colors hover:text-white">
                {c.name}
              </Link>
            ))}
          </nav>

          <nav aria-label="Thông tin & Kênh mua" className="flex flex-col gap-3 text-sm md:col-span-2">
            <p className="text-sm font-medium text-white">Thông tin</p>
            <Link href="/gioi-thieu" className="text-white/75 transition-colors hover:text-white">
              Về chúng tôi
            </Link>
            <Link href="/blog" className="text-white/75 transition-colors hover:text-white">
              Kiến thức đồ da
            </Link>
            <Link href="/tim-kiem" className="text-white/75 transition-colors hover:text-white">
              Tìm kiếm
            </Link>
            {settings.facebookUrl && (
              <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-white/75 transition-colors hover:text-white">
                <span>Fanpage Facebook</span>
                <ArrowUpRightIcon size={13} className="text-white/45" />
              </a>
            )}
          </nav>

          <div className="flex flex-col gap-3 text-sm md:col-span-3">
            <p className="text-sm font-medium text-white">Liên hệ</p>
            {settings.hotline && (
              <p className="text-white/80">
                Hotline / Zalo:{' '}
                {tel ? (
                  <a href={`tel:${tel}`} className="font-medium text-white hover:underline">
                    {settings.hotline}
                  </a>
                ) : (
                  <span className="font-medium text-white">{settings.hotline}</span>
                )}
              </p>
            )}
            {settings.email && (
              <a href={`mailto:${settings.email}`} className="text-white/80 transition-colors hover:text-white">
                {settings.email}
              </a>
            )}
            {settings.address && <p className="leading-relaxed text-white/65">{settings.address}</p>}
            {settings.zaloUrl && (
              <a
                href={settings.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
              >
                <span>Nhắn Zalo tư vấn size &amp; mua sỉ</span>
                <ArrowUpRightIcon size={13} />
              </a>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:items-center">
          <p>© {settings.shopName}. Bảo lưu mọi quyền.</p>
          <p>Đặt hàng chính hãng qua Shopee &amp; TikTok Shop</p>
        </div>
      </div>
    </footer>
  )
}
