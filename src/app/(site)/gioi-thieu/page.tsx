import type { Metadata } from 'next'
import { RichText } from '@/components/site/RichText'
import { SanityImg } from '@/components/site/SanityImg'
import { getAbout } from '@/lib/sanity/queries'

export async function generateMetadata(): Promise<Metadata> {
  const about = await getAbout()
  return { title: about?.title ?? 'Giới thiệu', alternates: { canonical: '/gioi-thieu' } }
}

export default async function AboutPage() {
  const about = await getAbout()
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="mb-8 font-display text-5xl tracking-tight">{about?.title ?? 'Giới thiệu'}</h1>
      {about?.image && (
        <div className="mb-10">
          <SanityImg image={about.image} aspect={3 / 2} width={1200} sizes="(min-width: 768px) 768px, 100vw" priority />
        </div>
      )}
      {about?.content?.length ? <RichText value={about.content} /> : <p>Nội dung đang được cập nhật.</p>}
    </div>
  )
}
