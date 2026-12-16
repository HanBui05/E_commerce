import Link from 'next/link'
import type { ProductCard as Card } from '@/lib/sanity/types'
import { Price } from './Price'
import { SanityImg } from './SanityImg'

type Props = { product: Card; sizes: string; priority?: boolean; large?: boolean }

export function ProductCard({ product, sizes, priority, large }: Props) {
  return (
    <Link href={`/san-pham/${product.slug}`} className="group flex h-full flex-col gap-4">
      <div className="relative bg-stone-2 p-2">
        <div className="relative overflow-hidden">
          {product.image ? (
            <SanityImg image={product.image} aspect={4 / 5} width={large ? 1200 : 800} sizes={sizes} priority={priority} alt={product.name} className="h-auto w-full" />
          ) : (
            <div className="aspect-[4/5] w-full bg-stone" />
          )}
          {product.image2 && (
            <SanityImg
              image={product.image2}
              aspect={4 / 5}
              width={large ? 1200 : 800}
              sizes={sizes}
              alt=""
              className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
          )}
        </div>
        {product.isNew && <span className="hang-tag stamp absolute left-0 top-5 bg-ink py-1.5 pl-3 text-stone">Mới</span>}
      </div>
      <div className="flex flex-col gap-2">
        <h3 className={`${large ? 'font-display text-3xl leading-tight' : 'text-[0.95rem] font-medium leading-snug'} decoration-oxblood decoration-2 underline-offset-4 group-hover:underline`}>
          {product.name}
        </h3>
        {product.colors && product.colors.length > 1 && (
          <p className="text-xs text-ink-2">
            <span className="sr-only">Có {product.colors.length} màu: </span>
            <span aria-hidden="true" className="inline-flex gap-1.5 align-middle">
              {product.colors.map((c) => (
                <span key={c.hex} className="inline-block h-3 w-3 border border-ink/30" style={{ background: c.hex }} />
              ))}
            </span>
          </p>
        )}
        <Price price={product.price} compareAt={product.compareAtPrice} />
      </div>
    </Link>
  )
}
