/** One sellable combination, like a Shopee "phân loại". color/size are '' when the product has none. price empty = product price. */
export type Variant = { color: string; size: string; sku: string; price?: number; available: boolean }

const same = (v: { color: string; size: string }, color: string, size: string) => v.color === color && v.size === size

/** Every color × size combination, keeping what the admin already typed for combinations that still exist. */
export function syncVariants(colors: string[], sizes: string[], existing: Variant[]): Variant[] {
  if (colors.length === 0 && sizes.length === 0) return []
  const cs = colors.length ? colors : ['']
  const ss = sizes.length ? sizes : ['']
  return cs.flatMap((color) =>
    ss.map((size) => {
      const old = existing.find((v) => same(v, color, size))
      return { color, size, sku: old?.sku ?? '', ...(old?.price != null ? { price: old.price } : {}), available: old?.available ?? true }
    }),
  )
}

// "Nâu bò" -> "NAUBO"
const code = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'D').replace(/[^a-z0-9]/gi, '').toUpperCase()

/** SP-TL-01 + Nâu bò + 105 cm -> SP-TL-01-NAUBO-105 */
export function variantSku(productSku: string, color: string, size: string) {
  return [productSku, code(color), size.match(/\d+/)?.[0] ?? code(size)].filter(Boolean).join('-')
}

/** Blank codes get the automatic one; codes typed by hand are kept. */
export const fillVariantSkus = (productSku: string, variants: Variant[]) =>
  variants.map((v) => ({ ...v, sku: v.sku.trim() || variantSku(productSku, v.color, v.size) }))

/** Lowest and highest price among combinations still for sale. */
export function priceRange(base: number, variants: { price?: number | null; available?: boolean }[] = []) {
  const prices = variants.filter((v) => v.available !== false).map((v) => v.price ?? base)
  return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : { min: base, max: base }
}
