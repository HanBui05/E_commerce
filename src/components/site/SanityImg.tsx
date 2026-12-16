import Image from 'next/image'
import { imageUrl, type SanityImage } from '@/lib/image'

type Props = {
  image: SanityImage
  /** width / height, e.g. 4/5 */
  aspect: number
  /** largest rendered width in px; srcset variants are produced by the Sanity loader */
  width: number
  sizes: string
  alt?: string
  priority?: boolean
  className?: string
}

export function SanityImg({ image, aspect, width, sizes, alt, priority, className }: Props) {
  return (
    <Image
      src={imageUrl(image, { width, aspect })}
      width={width}
      height={Math.round(width / aspect)}
      sizes={sizes}
      alt={alt ?? image.alt ?? ''}
      priority={priority}
      className={className}
    />
  )
}
