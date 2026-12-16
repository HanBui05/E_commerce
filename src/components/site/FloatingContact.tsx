'use client'
import { trackEvent } from '@/lib/analytics'

type Props = { zaloUrl?: string; hotline?: string }

export function FloatingContact({ zaloUrl, hotline }: Props) {
  const tel = hotline?.replace(/[^\d+]/g, '')
  if (!zaloUrl && !tel) return null
  return (
    <div className="fixed bottom-24 right-4 z-30 flex flex-col gap-2 md:bottom-6">
      {zaloUrl && (
        <a
          href={zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('click_contact', { channel: 'zalo' })}
          className="btn btn-dark h-12 min-w-12 px-4 text-sm shadow-lg"
        >
          Zalo
        </a>
      )}
      {tel && (
        <a href={`tel:${tel}`} onClick={() => trackEvent('click_contact', { channel: 'phone' })} className="btn btn-primary h-12 min-w-12 px-4 text-sm shadow-lg">
          Gọi
        </a>
      )}
    </div>
  )
}
