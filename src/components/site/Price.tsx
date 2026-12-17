import { discountPercent, formatVnd } from '@/lib/format'
import { RollingPrice } from './RollingPrice'

/** from: options cost different amounts, so price is the lowest one ("từ 450.000₫"). */
/** rolling: digits slide to the new value when the price changes (product page). */
type Props = { price: number; compareAt?: number | null; showNote?: boolean; size?: 'sm' | 'lg'; from?: boolean; rolling?: boolean }

export function Price({ price, compareAt, showNote, size = 'sm', from, rolling }: Props) {
  const pct = discountPercent(price, compareAt)
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 tabular-nums">
        <span
          className={
            size === 'lg'
              ? 'font-display text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-[1.75rem]'
              : 'text-[0.95rem] font-semibold text-ink'
          }
        >
          {from && <span className="mr-1 text-xs font-normal text-ink-3">từ</span>}
          {rolling ? <RollingPrice value={price} /> : formatVnd(price)}
        </span>
        {pct !== null && compareAt != null && (
          <>
            <s className={size === 'lg' ? 'text-base text-ink-3' : 'text-xs text-ink-3'}>{formatVnd(compareAt)}</s>
            <span
              className={
                size === 'lg'
                  ? 'rounded-md bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent'
                  : 'rounded bg-accent-soft px-1.5 py-0.5 text-xs font-semibold text-accent'
              }
            >
              -{pct}%
            </span>
          </>
        )}
      </div>
      {showNote && <p className="text-xs text-ink-3">Giá tham khảo, có thể khác theo khuyến mãi trên sàn.</p>}
    </div>
  )
}
