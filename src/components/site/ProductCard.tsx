import Link from 'next/link'
import type { ProductCard as Card } from '@/lib/sanity/types'
import { ArrowRightIcon } from './Icons'
import { priceRange } from '@/lib/variants'
import { Price } from './Price'
import { SanityImg } from './SanityImg'

type Props = { product: Card; sizes: string; priority?: boolean; large?: boolean }

export function ProductCard({ product, sizes, priority, large }: Props) {
  const range = priceRange(product.price, product.variants ?? [])
  return (
    <Link href={`/san-pham/${product.slug}`} className="group flex h-full flex-col">
      <div className="relative overflow-hidden rounded-xl bg-surface-2 ring-1 ring-inset ring-black/[0.04]">
        <div className="relative aspect-[4/5] w-full overflow-hidden">
          {product.image ? (
            <SanityImg
              image={product.image}
              aspect={4 / 5}
              width={large ? 1200 : 800}
              sizes={sizes}
              priority={priority}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-surface-2 text-xs text-ink-3">
              Chưa có ảnh
            </div>
          )}

          {product.image2 && (
            <SanityImg
              image={product.image2}
              aspect={4 / 5}
              width={large ? 1200 : 800}
              sizes={sizes}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-500 ease-out group-hover:scale-[1.035] group-hover:opacity-100"
            />
          )}
        </div>

        {product.isNew && (
          <span className="absolute left-2.5 top-2.5 rounded-md bg-white/95 px-2.5 py-1 text-xs font-semibold tracking-wide text-ink shadow-xs backdrop-blur-xs">
            Mới
          </span>
        )}

        <div className="pointer-events-none absolute inset-x-3 bottom-3 hidden translate-y-1.5 opacity-0 transition-all duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 sm:block">
          <span className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-white/95 text-xs font-semibold text-ink shadow-sm backdrop-blur-xs">
            <span>Xem chi tiết</span>
            <ArrowRightIcon size={13} />
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        {product.colors && product.colors.length > 0 && (
          <div className="mb-2 flex items-center gap-1.5">
            <span className="sr-only">Có {product.colors.length} màu: </span>
            <span aria-hidden="true" className="inline-flex items-center gap-1.5">
              {product.colors.slice(0, 5).map((c) => (
                <span
                  key={c.hex + c.name}
                  title={c.name}
                  className="inline-block h-3.5 w-3.5 rounded-full ring-1 ring-inset ring-black/20"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
              {product.colors.length > 5 && (
                <span className="text-xs text-ink-3">+{product.colors.length - 5}</span>
              )}
            </span>
          </div>
        )}

        <h3
          className={`line-clamp-2 font-medium leading-snug text-ink transition-colors group-hover:text-accent ${
            large ? 'font-display text-lg font-semibold sm:text-xl' : 'text-[0.92rem]'
          }`}
        >
          {product.name}
        </h3>

        <div className="mt-auto pt-2">
          <Price price={range.min} compareAt={product.compareAtPrice} from={range.min !== range.max} />
        </div>
      </div>
    </Link>
  )
}
