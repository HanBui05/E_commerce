// next/image loader: lets cdn.sanity.io produce each srcset width, keeping the crop's aspect ratio.
export default function sanityLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  if (!src.startsWith(`${process.env.NEXT_PUBLIC_SANITY_CDN_URL || 'https://cdn.sanity.io'}/images/`)) return src
  const url = new URL(src)
  const w = Number(url.searchParams.get('w'))
  const h = Number(url.searchParams.get('h'))
  url.searchParams.set('w', String(width))
  if (w && h) url.searchParams.set('h', String(Math.round((h * width) / w)))
  if (quality) url.searchParams.set('q', String(quality))
  return url.toString()
}
