'use client'
import { trackEvent } from '@/lib/analytics'
import { MessageIcon, PhoneIcon } from './Icons'

type Props = { zaloUrl?: string; hotline?: string }

export function FloatingContact({ zaloUrl, hotline }: Props) {
  const tel = hotline?.replace(/[^\d+]/g, '')
  if (!zaloUrl && !tel) return null

  return (
    <div className="fixed bottom-24 right-4 z-30 flex flex-col items-end gap-2.5 lg:bottom-6 lg:right-6">
      {zaloUrl && (
        <a
          href={zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Nhắn Zalo tư vấn"
          onClick={() => trackEvent('click_contact', { channel: 'zalo' })}
          className="group flex h-12 items-center gap-2.5 rounded-full border border-border bg-white px-4 text-sm font-semibold text-ink shadow-[0_8px_24px_-6px_rgb(18_19_22/0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/40 hover:shadow-[0_12px_28px_-6px_rgb(18_19_22/0.28)]"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zalo text-white">
            <MessageIcon size={13} />
          </span>
          <span>Zalo</span>
        </a>
      )}
      {tel && (
        <a
          href={`tel:${tel}`}
          aria-label={`Gọi hotline ${hotline}`}
          onClick={() => trackEvent('click_contact', { channel: 'phone' })}
          className="group flex h-12 items-center gap-2.5 rounded-full bg-ink px-4 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgb(31_24_19/0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#26282e]"
        >
          <PhoneIcon size={15} />
          <span>Gọi tư vấn</span>
        </a>
      )}
    </div>
  )
}
