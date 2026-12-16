import { PortableText, type PortableTextComponents } from '@portabletext/react'
import type { SanityImage } from '@/lib/image'
import type { PortableText as Blocks } from '@/lib/sanity/types'
import { SanityImg } from './SanityImg'

const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => (
      <h2 className="mt-9 font-display text-xl font-semibold tracking-[-0.015em] text-ink sm:text-2xl">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-7 font-display text-lg font-semibold text-ink">
        {children}
      </h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-2 rounded-r-lg border-l-[3px] border-accent bg-surface py-3 pl-5 pr-4 text-[0.98rem] leading-relaxed text-ink">
        {children}
      </blockquote>
    ),
    normal: ({ children }) => <p className="text-[0.98rem] leading-[1.75] text-ink-2">{children}</p>,
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc space-y-2 pl-5 text-[0.98rem] leading-relaxed text-ink-2">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal space-y-2 pl-5 text-[0.98rem] leading-relaxed text-ink-2">{children}</ol>,
  },
  marks: {
    strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
    link: ({ children, value }) => {
      const href: string = value?.href ?? ''
      const external = /^https?:\/\//.test(href)
      return (
        <a
          href={href}
          className="font-medium text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {children}
        </a>
      )
    },
  },
  types: {
    image: ({ value }: { value: SanityImage & { caption?: string } }) => (
      <figure className="my-7">
        <div className="overflow-hidden rounded-xl bg-surface-2">
          <SanityImg image={value} aspect={3 / 2} width={1200} sizes="(min-width: 768px) 720px, 100vw" className="h-auto w-full object-cover" />
        </div>
        {value.caption && <figcaption className="mt-2.5 text-center text-xs text-ink-3">{value.caption}</figcaption>}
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
