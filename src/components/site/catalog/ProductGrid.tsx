import type { ProductCard as Card } from '@/lib/sanity/types'
import { ProductCard } from '../ProductCard'

export function ProductGrid({ products }: { products: Card[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
      {products.map((p, i) => (
        <li key={p._id} className="animate-slide-up" style={{ animationDelay: `${Math.min(i, 7) * 35}ms` }}>
          <ProductCard product={p} priority={i < 4} sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" />
        </li>
      ))}
    </ul>
  )
}
