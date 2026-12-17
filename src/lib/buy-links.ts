import { isValidMarketplaceUrl, type Marketplace } from './marketplace'

export type BuyLink = { platform: Marketplace; url: string; label: string }

export function buyLinks(p: { shopeeUrl?: string | null; tiktokUrl?: string | null }): BuyLink[] {
  const links: BuyLink[] = []
  if (p.shopeeUrl && isValidMarketplaceUrl(p.shopeeUrl, 'shopee')) links.push({ platform: 'shopee', url: p.shopeeUrl, label: 'Mua trên Shopee' })
  if (p.tiktokUrl && isValidMarketplaceUrl(p.tiktokUrl, 'tiktok')) links.push({ platform: 'tiktok', url: p.tiktokUrl, label: 'Mua trên TikTok Shop' })
  return links
}

/** "0901 234 567" or "+84 901…" -> https://zalo.me/0901234567; Zalo accounts are tied to mobile numbers. */
export function zaloFromPhone(phone?: string | null) {
  const d = (phone ?? '').replace(/\D/g, '').replace(/^84/, '0')
  return /^0[35789]\d{8}$/.test(d) ? `https://zalo.me/${d}` : undefined
}
