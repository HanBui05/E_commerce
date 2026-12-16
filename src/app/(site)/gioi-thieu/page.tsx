import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRightIcon, MessageIcon, PhoneIcon, ShopeeMark, TikTokMark } from '@/components/site/Icons'
import { RichText } from '@/components/site/RichText'
import { SanityImg } from '@/components/site/SanityImg'
import { getAbout, getSettings } from '@/lib/sanity/queries'

export async function generateMetadata(): Promise<Metadata> {
  const about = await getAbout()
  return { title: about?.title ?? 'Giới thiệu', alternates: { canonical: '/gioi-thieu' } }
}

export default async function AboutPage() {
  const [about, settings] = await Promise.all([getAbout(), getSettings()])
  const tel = settings.hotline?.replace(/[^\d+]/g, '')

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-3xl">
        <nav aria-label="Đường dẫn" className="mb-4 text-xs text-ink-3">
          <ol className="flex items-center gap-2">
            <li><Link href="/" className="hover:text-ink">Trang chủ</Link></li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-ink">Giới thiệu</li>
          </ol>
        </nav>

        <header className="border-b border-border pb-6">
          <h1 className="font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-3xl">
            {about?.title ?? 'Về chúng tôi'}
          </h1>
          <p className="mt-1.5 text-sm text-ink-2">{settings.shopName}</p>
        </header>

        {about?.image && (
          <div className="mt-8 overflow-hidden rounded-2xl bg-surface-2">
            <SanityImg
              image={about.image}
              aspect={3 / 2}
              width={1200}
              sizes="(min-width: 768px) 768px, 100vw"
              priority
              className="h-auto w-full object-cover"
            />
          </div>
        )}

        <div className="mt-8">
          {about?.content?.length ? (
            <RichText value={about.content} />
          ) : (
            <p className="text-sm leading-relaxed text-ink-2">Nội dung giới thiệu đang được cập nhật.</p>
          )}
        </div>

        {/* Contact & official storefronts */}
        <section aria-labelledby="lien-he-shop" className="mt-12 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h2 id="lien-he-shop" className="font-display text-xl font-semibold tracking-[-0.015em] text-ink">
            Liên hệ &amp; Kênh đặt hàng chính hãng
          </h2>
          <p className="mt-1.5 text-sm text-ink-2">
            Cần tư vấn chọn size thắt lưng, gói quà tặng hoặc nhập sỉ, liên hệ trực tiếp với chúng tôi qua các kênh bên dưới.
          </p>

          <dl className="mt-6 grid gap-4 border-t border-border pt-6 text-sm sm:grid-cols-2">
            {settings.hotline && (
              <div>
                <dt className="text-xs font-medium text-ink-3">Hotline / Zalo</dt>
                <dd className="mt-1 font-semibold text-ink">
                  {tel ? (
                    <a href={`tel:${tel}`} className="inline-flex items-center gap-1.5 hover:text-accent">
                      <PhoneIcon size={14} />
                      <span>{settings.hotline}</span>
                    </a>
                  ) : (
                    settings.hotline
                  )}
                </dd>
              </div>
            )}
            {settings.email && (
              <div>
                <dt className="text-xs font-medium text-ink-3">Email</dt>
                <dd className="mt-1 font-medium text-ink">
                  <a href={`mailto:${settings.email}`} className="hover:underline">{settings.email}</a>
                </dd>
              </div>
            )}
            {settings.address && (
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-ink-3">Địa chỉ</dt>
                <dd className="mt-1 text-ink-2">{settings.address}</dd>
              </div>
            )}
          </dl>

          <div className="mt-6 flex flex-wrap gap-2.5 border-t border-border pt-6">
            {settings.shopeeShopUrl && (
              <a href={settings.shopeeShopUrl} target="_blank" rel="noopener noreferrer" className="btn btn-shopee h-11 px-4 text-xs sm:text-sm">
                <ShopeeMark size={16} />
                <span>Gian hàng Shopee</span>
                <ArrowUpRightIcon size={14} />
              </a>
            )}
            {settings.tiktokShopUrl && (
              <a href={settings.tiktokShopUrl} target="_blank" rel="noopener noreferrer" className="btn btn-tiktok h-11 px-4 text-xs sm:text-sm">
                <TikTokMark size={16} />
                <span>TikTok Shop</span>
                <ArrowUpRightIcon size={14} />
              </a>
            )}
            {settings.zaloUrl && (
              <a href={settings.zaloUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary h-11 px-4 text-xs sm:text-sm">
                <MessageIcon size={16} className="text-zalo" />
                <span>Nhắn Zalo</span>
              </a>
            )}
            {settings.facebookUrl && (
              <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary h-11 px-4 text-xs sm:text-sm">
                <span>Fanpage Facebook</span>
                <ArrowUpRightIcon size={14} />
              </a>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
