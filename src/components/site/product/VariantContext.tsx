'use client'
import { createContext, useContext, useState } from 'react'
import type { Color } from '@/lib/sanity/types'
import type { Variant } from '@/lib/variants'
import { Price } from '../Price'

type Ctx = {
  color?: Color
  size?: string
  /** The table row for the chosen color + size; undefined when the product has no table. */
  variant?: Variant
  pickColor: (name: string) => void
  pickSize: (s: string) => void
  isAvailable: (color: string | undefined, size: string | undefined) => boolean
}
const VariantCtx = createContext<Ctx>({ pickColor: () => {}, pickSize: () => {}, isAvailable: () => true })

export const findVariant = (variants: Variant[] | null | undefined, color?: string, size?: string) =>
  variants?.find((v) => v.color === (color ?? '') && v.size === (size ?? ''))

/** Shares the chosen color and size between the picker, the gallery and the prices on the product page. */
// Sanity returns null (not undefined) for fields an older product never had, so parameter defaults are not enough.
export function VariantProvider({ colors, sizes, variants, children }: { colors?: Color[] | null; sizes?: string[] | null; variants?: Variant[] | null; children: React.ReactNode }) {
  const isAvailable = (c: string | undefined, s: string | undefined) => findVariant(variants, c, s)?.available !== false
  const firstSize = (c?: string) => sizes?.find((s) => isAvailable(c, s)) ?? sizes?.[0]
  const firstColor = colors?.find((c) => !sizes?.length ? isAvailable(c.name, undefined) : sizes.some((s) => isAvailable(c.name, s)))?.name ?? colors?.[0]?.name
  const [colorName, setColorName] = useState(firstColor)
  const [size, pickSize] = useState(() => firstSize(firstColor))
  const pickColor = (name: string) => {
    setColorName(name)
    // Keep the size if that combination is on sale, otherwise move to one that is.
    if (!isAvailable(name, size)) pickSize(firstSize(name))
  }
  const color = colors?.find((c) => c.name === colorName)
  const variant = findVariant(variants, colorName, size)
  return <VariantCtx.Provider value={{ color, size, variant, pickColor, pickSize, isAvailable }}>{children}</VariantCtx.Provider>
}

export const useVariant = () => useContext(VariantCtx)

/** Product price for the chosen color and size, animating when it changes. */
export function VariantPrice({ price, compareAt }: { price: number; compareAt?: number | null }) {
  const now = useVariant().variant?.price ?? price
  return <Price price={now} compareAt={compareAt && compareAt > now ? compareAt : null} size="lg" showNote rolling />
}

/** "Mã SP": the chosen combination's code when there is one. */
export function VariantSku({ sku }: { sku?: string }) {
  const code = useVariant().variant?.sku || sku
  return code ? <span className="ml-auto text-xs font-medium text-ink-3 tabular-nums">Mã SP: {code}</span> : null
}
