import { discountPercent, formatVnd } from '@/lib/format'

type Props = { price: number; compareAt?: number | null; showNote?: boolean; size?: 'sm' | 'lg' }

export function Price({ price, compareAt, showNote, size = 'sm' }: Props) {
  const pct = discountPercent(price, compareAt)
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className={size === 'lg' ? 'text-2xl font-semibold tracking-tight' : 'font-semibold'}>{formatVnd(price)}</span>
        {pct !== null && compareAt != null && (
          <>
            <s className="text-sm text-ink-2">{formatVnd(compareAt)}</s>
            <span className="text-sm font-semibold text-oxblood">-{pct}%</span>
          </>
        )}
      </div>
      {showNote && <p className="text-xs text-ink-2">Giá tham khảo, có thể khác theo khuyến mãi trên sàn.</p>}
    </div>
  )
}
