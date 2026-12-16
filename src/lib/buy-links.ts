import { isValidMarketplaceUrl, type Marketplace } from './marketplace'

export type BuyLink = { platform: Marketplace; url: string; label: string }

export function buyLinks(p: { shopeeUrl?: string | null; tiktokUrl?: string | null }): BuyLink[] {
  const links: BuyLink[] = []
  if (p.shopeeUrl && isValidMarketplaceUrl(p.shopeeUrl, 'shopee')) links.push({ platform: 'shopee', url: p.shopeeUrl, label: 'Mua trên Shopee' })
  if (p.tiktokUrl && isValidMarketplaceUrl(p.tiktokUrl, 'tiktok')) links.push({ platform: 'tiktok', url: p.tiktokUrl, label: 'Mua trên TikTok Shop' })
  return links
}
