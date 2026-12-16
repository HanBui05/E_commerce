import type { ProductCard as Card } from '@/lib/sanity/types'
import { ProductCard } from '../ProductCard'

export function ProductGrid({ products }: { products: Card[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 md:gap-x-6">
      {products.map((p, i) => (
        <li key={p._id}>
          <ProductCard product={p} priority={i < 4} sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" />
        </li>
      ))}
    </ul>
  )
}
