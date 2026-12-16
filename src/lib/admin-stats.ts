type Item = { visible: boolean; shopeeUrl?: string | null; tiktokUrl?: string | null }

export function productStats(list: Item[]) {
  const visible = list.filter((p) => p.visible).length
  return {
    total: list.length,
    visible,
    hidden: list.length - visible,
    missingLinks: list.filter((p) => !p.shopeeUrl || !p.tiktokUrl).length,
  }
}
