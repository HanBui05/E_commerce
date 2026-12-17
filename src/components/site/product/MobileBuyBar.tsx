'use client'
import { useEffect, useState } from 'react'
import type { BuyLink } from '@/lib/buy-links'
import { RollingPrice } from '../RollingPrice'
import { BuyButtons } from './BuyButtons'
import { useVariant } from './VariantContext'

type Props = { links: BuyLink[]; price: number; sku?: string; zaloUrl?: string; hotline?: string }

export function MobileBuyBar({ price: basePrice, ...rest }: Props) {
  const price = useVariant().variant?.price ?? basePrice
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const target = document.getElementById('product-buy-inline')
    if (!target || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setVisible(!entry.isIntersecting)
      },
      { threshold: 0.1 },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgb(18_19_22/0.18)] backdrop-blur-md transition-transform duration-250 ease-out lg:hidden ${
        visible ? 'translate-y-0' : 'pointer-events-none translate-y-full'
      }`}
    >
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <div className="shrink-0">
          <p className="text-xs text-ink-3">Giá tham khảo</p>
          <p className="text-sm font-semibold text-ink tabular-nums"><RollingPrice value={price} /></p>
        </div>
        <div className="flex-1">
          <BuyButtons {...rest} compact />
        </div>
      </div>
    </div>
  )
}
