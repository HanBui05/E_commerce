import type { BuyLink } from '@/lib/buy-links'
import { formatVnd } from '@/lib/format'
import { BuyButtons } from './BuyButtons'

type Props = { links: BuyLink[]; price: number; sku?: string; zaloUrl?: string; hotline?: string }

export function MobileBuyBar({ price, ...rest }: Props) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-ink/15 bg-stone px-4 py-3 lg:hidden">
      <p className="shrink-0 font-semibold">{formatVnd(price)}</p>
      <div className="flex-1">
        <BuyButtons {...rest} compact />
      </div>
    </div>
  )
}
