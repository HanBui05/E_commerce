'use client'
import { trackEvent } from '@/lib/analytics'
import type { BuyLink } from '@/lib/buy-links'

type Props = { links: BuyLink[]; sku?: string; zaloUrl?: string; hotline?: string; compact?: boolean }

export function BuyButtons({ links, sku = '', zaloUrl, hotline, compact }: Props) {
  if (links.length === 0) {
    const tel = hotline?.replace(/[^\d+]/g, '')
    return (
      <div className={compact ? 'flex gap-2' : 'flex flex-col gap-3 border-[1.5px] border-ink p-5'}>
        {!compact && <p className="text-sm">Mẫu này đang bán trực tiếp. Liên hệ Zalo để đặt hàng.</p>}
        {zaloUrl && (
          <a href={zaloUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('click_contact', { channel: 'zalo', sku })} className="btn btn-primary flex-1">
            Liên hệ Zalo để đặt hàng
          </a>
        )}
        {!zaloUrl && tel && (
          <a href={`tel:${tel}`} onClick={() => trackEvent('click_contact', { channel: 'phone', sku })} className="btn btn-primary flex-1">
            Gọi {hotline} để đặt hàng
          </a>
        )}
      </div>
    )
  }
  return (
    <div className={compact ? 'flex gap-2' : 'flex flex-col gap-3'}>
      {links.map((l, i) => (
        <a
          key={l.platform}
          href={l.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('click_buy', { platform: l.platform, sku })}
          className={`btn flex-1 whitespace-nowrap ${compact ? 'px-3 text-sm' : ''} ${i === 0 ? 'btn-primary' : 'btn-ghost'}`}
        >
          {compact ? (l.platform === 'shopee' ? 'Shopee' : 'TikTok') : l.label}
          <span aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  )
}
