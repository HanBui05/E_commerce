'use client'
import { trackEvent } from '@/lib/analytics'
import type { BuyLink } from '@/lib/buy-links'
import { ArrowUpRightIcon, MessageIcon, PhoneIcon, ShopeeMark, TikTokMark } from '../Icons'

type Props = { links: BuyLink[]; sku?: string; zaloUrl?: string; hotline?: string; compact?: boolean }

export function BuyButtons({ links, sku = '', zaloUrl, hotline, compact }: Props) {
  const tel = hotline?.replace(/[^\d+]/g, '')

  if (links.length === 0) {
    return (
      <div className={compact ? 'flex gap-2' : 'flex flex-col gap-3 rounded-xl border border-border bg-surface p-4'}>
        {!compact && (
          <p className="text-sm leading-relaxed text-ink-2">
            {zaloUrl || tel
              ? 'Mẫu này đang được tư vấn và đặt hàng trực tiếp. Nhắn Zalo hoặc gọi ngay để được kiểm tra hàng và chọn size.'
              : 'Shop đang cập nhật kênh đặt hàng cho mẫu này. Bạn quay lại sau ít phút nhé.'}
          </p>
        )}
        {zaloUrl && (
          <a
            href={zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('click_contact', { channel: 'zalo', sku })}
            className={`btn btn-primary flex-1 ${compact ? 'h-11 px-3 text-xs' : 'h-12'}`}
          >
            <MessageIcon size={16} />
            <span>{compact ? 'Nhắn Zalo' : 'Liên hệ Zalo để đặt hàng'}</span>
          </a>
        )}
        {!zaloUrl && tel && (
          <a
            href={`tel:${tel}`}
            onClick={() => trackEvent('click_contact', { channel: 'phone', sku })}
            className={`btn btn-primary flex-1 ${compact ? 'h-11 px-3 text-xs' : 'h-12'}`}
          >
            <PhoneIcon size={16} />
            <span>{compact ? 'Gọi đặt hàng' : `Gọi ${hotline} để đặt hàng`}</span>
          </a>
        )}
      </div>
    )
  }

  return (
    <div className={compact ? 'flex gap-2' : 'flex flex-col gap-2.5'}>
      {links.map((l) => {
        const isShopee = l.platform === 'shopee'
        return (
          <a
            key={l.platform}
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('click_buy', { platform: l.platform, sku })}
            className={`group btn flex-1 whitespace-nowrap ${
              compact ? 'h-11 px-3 text-xs' : 'h-12 justify-between px-5 text-sm'
            } ${isShopee ? 'btn-shopee' : 'btn-tiktok'}`}
          >
            <span className="inline-flex items-center gap-2">
              {isShopee ? <ShopeeMark size={compact ? 15 : 18} /> : <TikTokMark size={compact ? 15 : 18} />}
              <span>{compact ? (isShopee ? 'Shopee' : 'TikTok') : l.label}</span>
            </span>
            <ArrowUpRightIcon
              size={compact ? 14 : 16}
              className="opacity-85 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        )
      })}
    </div>
  )
}
