'use client'
import { useState } from 'react'
import type { SanityImage } from '@/lib/image'
import { SanityImg } from '../SanityImg'

export function Gallery({ images, name }: { images: SanityImage[]; name: string }) {
  const [active, setActive] = useState(0)
  const current = images[active]
  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto md:w-20 md:flex-col md:overflow-visible" aria-label="Ảnh sản phẩm">
          {images.map((img, i) => (
            <li key={img.asset._ref + i} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Xem ảnh ${i + 1}`}
                aria-current={i === active}
                className={`block w-16 border-2 p-0.5 md:w-20 ${i === active ? 'border-oxblood' : 'border-transparent hover:border-ink/30'}`}
              >
                <SanityImg image={img} aspect={4 / 5} width={160} sizes="80px" alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex-1 bg-stone-2 p-2">
        {current ? (
          <SanityImg key={active} image={current} aspect={4 / 5} width={1600} sizes="(min-width: 1024px) 55vw, 100vw" priority={active === 0} alt={current.alt || name} className="h-auto w-full" />
        ) : (
          <div className="aspect-[4/5] w-full bg-stone" />
        )}
      </div>
    </div>
  )
}
