import { formatVnd } from '@/lib/format'

const DIGITS = '0123456789'

/**
 * Odometer-style price: each digit is a 0–9 column that slides to its value, so only the digits
 * that change move. Pure CSS transition, nothing runs when the price stays the same.
 */
export function RollingPrice({ value }: { value: number }) {
  const text = formatVnd(value)
  const chars = [...text]
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex tabular-nums">
        {chars.map((ch, i) => {
          // Keyed from the right so the units column stays put when the number gets longer or shorter.
          const key = chars.length - i
          if (!/\d/.test(ch)) return <span key={key}>{ch}</span>
          return (
            <span key={key} className="relative inline-block h-[1lh] overflow-hidden">
              <span
                data-digit={ch}
                className="flex flex-col transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                style={{ transform: `translateY(-${Number(ch) * 10}%)` }}
              >
                {[...DIGITS].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          )
        })}
      </span>
    </>
  )
}
