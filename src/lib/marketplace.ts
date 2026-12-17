export type Marketplace = 'shopee' | 'tiktok'

const HOSTS: Record<string, Marketplace> = {
  'shopee.vn': 'shopee',
  's.shopee.vn': 'shopee',
  'shope.ee': 'shopee',
  'shp.ee': 'shopee', // share links from the Shopee app
  'vn.shp.ee': 'shopee',
  'tiktok.com': 'tiktok',
  'www.tiktok.com': 'tiktok',
  'vt.tiktok.com': 'tiktok',
  'vm.tiktok.com': 'tiktok',
}

export function marketplaceOf(url: string): Marketplace | null {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return null
  }
  if (parsed.protocol !== 'https:') return null
  return HOSTS[parsed.hostname] ?? null
}

export function isValidMarketplaceUrl(url: string, platform: Marketplace): boolean {
  return marketplaceOf(url) === platform
}
