import { createImageUrlBuilder } from '@sanity/image-url'

export type SanityImage = {
  asset: { _ref: string }
  alt?: string
  hotspot?: { x: number; y: number }
}

type Opts = { width: number; aspect?: number; quality?: number }

function builder() {
  return createImageUrlBuilder({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
    baseUrl: process.env.NEXT_PUBLIC_SANITY_CDN_URL || undefined,
  })
}

export function imageUrl(img: SanityImage, { width, aspect, quality = 75 }: Opts): string {
  // Pass only the asset so the builder does not compute its own rect crop; we crop with the focal point ourselves.
  let b = builder().image(img.asset).width(width).quality(quality).auto('format')
  if (aspect) {
    b = b
      .height(Math.round(width / aspect))
      .fit('crop')
      .crop('focalpoint')
      .focalPoint(img.hotspot?.x ?? 0.5, img.hotspot?.y ?? 0.5)
  }
  return b.url()
}

export function ogImageUrl(img: SanityImage): string {
  return imageUrl(img, { width: 1200, aspect: 1200 / 630 })
}
