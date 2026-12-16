import { PortableText, type PortableTextComponents } from '@portabletext/react'
import type { PortableText as Blocks } from '@/lib/sanity/types'
import type { SanityImage } from '@/lib/image'
import { SanityImg } from './SanityImg'

const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => <h2 className="mt-10 font-display text-3xl tracking-tight">{children}</h2>,
    h3: ({ children }) => <h3 className="mt-8 text-xl font-semibold">{children}</h3>,
    blockquote: ({ children }) => <blockquote className="border-l-2 border-brass pl-5 font-display text-xl italic">{children}</blockquote>,
    normal: ({ children }) => <p className="leading-relaxed">{children}</p>,
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc space-y-1 pl-5">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal space-y-1 pl-5">{children}</ol>,
  },
  marks: {
    link: ({ children, value }) => {
      const href: string = value?.href ?? ''
      const external = /^https?:\/\//.test(href)
      return (
        <a href={href} className="underline decoration-oxblood decoration-2 underline-offset-4" {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {children}
        </a>
      )
    },
  },
  types: {
    image: ({ value }: { value: SanityImage & { caption?: string } }) => (
      <figure className="my-8">
        <div className="bg-stone-2 p-2">
          <SanityImg image={value} aspect={3 / 2} width={1200} sizes="(min-width: 768px) 720px, 100vw" />
        </div>
        {value.caption && <figcaption className="mt-2 text-sm text-ink-2">{value.caption}</figcaption>}
      </figure>
    ),
  },
}

export function RichText({ value }: { value?: Blocks }) {
  if (!value?.length) return null
  return (
    <div className="flex flex-col gap-4">
      <PortableText value={value} components={components} />
    </div>
  )
}
