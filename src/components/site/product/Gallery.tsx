'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { SanityImage } from '@/lib/image'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, ZoomInIcon } from '../Icons'
import { SanityImg } from '../SanityImg'
import { useVariant } from './VariantContext'

export function Gallery({ images, name }: { images: SanityImage[]; name: string }) {
  const [active, setActive] = useState(0)
  const [lightbox, setLightbox] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const { color } = useVariant()
  const [shownColor, setShownColor] = useState(color)
  // Picking a color jumps to that color's photo (state update during render, no effect).
  if (color !== shownColor) {
    setShownColor(color)
    const i = images.findIndex((img) => img.asset._ref === color?.imageRef)
    if (i >= 0) setActive(i)
  }
  // The photo shown before the current one stays underneath while the new one loads and fades in,
  // so switching never flashes an empty frame.
  const [lastActive, setLastActive] = useState(active)
  const [under, setUnder] = useState<number | null>(null)
  if (lastActive !== active) {
    setUnder(lastActive)
    setLastActive(active)
  }
  const total = images.length
  const current = images[active]
  const below = under !== null && under !== active ? images[under] : undefined

  const next = useCallback(() => {
    if (total > 1) setActive((i) => (i + 1) % total)
  }, [total])

  const prev = useCallback(() => {
    if (total > 1) setActive((i) => (i - 1 + total) % total)
  }, [total])

  useEffect(() => {
    if (!lightbox) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(false)
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [lightbox, next, prev])

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null
  }

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
    const delta = endX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(delta) > 40) {
      if (delta < 0) next()
      else prev()
    }
  }

  return (
    <>
      <div className="flex flex-col-reverse gap-3 md:flex-row md:gap-4">
        {total > 1 && (
          <ul
            className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1 md:w-[82px] md:shrink-0 md:flex-col md:overflow-visible md:pb-0"
            aria-label="Ảnh thu nhỏ sản phẩm"
          >
            {images.map((img, i) => {
              const selected = i === active
              return (
                <li key={img.asset._ref + i} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`Xem ảnh ${i + 1}`}
                    aria-current={selected}
                    className={`block w-16 overflow-hidden rounded-lg bg-surface-2 transition-all md:w-full ${
                      selected
                        ? 'ring-2 ring-ink ring-offset-2'
                        : 'opacity-70 ring-1 ring-border hover:opacity-100'
                    }`}
                  >
                    <SanityImg image={img} aspect={4 / 5} width={160} sizes="82px" alt="" className="h-auto w-full object-cover" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        <div
          className="group relative flex-1 overflow-hidden rounded-2xl bg-surface-2 ring-1 ring-inset ring-black/[0.04]"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {below && (
            <SanityImg
              image={below}
              aspect={4 / 5}
              width={1600}
              sizes="(min-width: 1024px) 55vw, 100vw"
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          {current ? (
            <button
              type="button"
              onClick={() => setLightbox(true)}
              aria-label={`Phóng to ảnh ${active + 1} của ${name}`}
              className="relative block w-full cursor-zoom-in text-left"
            >
              <SanityImg
                key={active}
                image={current}
                aspect={4 / 5}
                width={1600}
                sizes="(min-width: 1024px) 55vw, 100vw"
                priority={active === 0}
                alt={current.alt || name}
                className="animate-photo-in h-auto w-full object-cover"
              />
            </button>
          ) : (
            <div className="flex aspect-[4/5] w-full items-center justify-center text-sm text-ink-3">Chưa có ảnh</div>
          )}

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Ảnh trước"
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border/60 bg-white/90 text-ink shadow-sm backdrop-blur-xs transition-all hover:bg-white md:opacity-0 md:group-hover:opacity-100"
              >
                <ChevronLeftIcon size={18} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Ảnh sau"
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border/60 bg-white/90 text-ink shadow-sm backdrop-blur-xs transition-all hover:bg-white md:opacity-0 md:group-hover:opacity-100"
              >
                <ChevronRightIcon size={18} />
              </button>
            </>
          )}

          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between">
            {total > 1 ? (
              <span className="rounded-md bg-ink/75 px-2.5 py-1 text-xs font-medium text-white tabular-nums backdrop-blur-xs">
                {active + 1} / {total}
              </span>
            ) : (
              <span />
            )}
            {current && (
              <button
                type="button"
                onClick={() => setLightbox(true)}
                aria-label="Mở chế độ phóng to"
                className="pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/90 px-3 text-xs font-semibold text-ink shadow-sm backdrop-blur-xs transition-colors hover:bg-white"
              >
                <ZoomInIcon size={15} />
                <span>Phóng to</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {lightbox && current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Xem ảnh phóng to: ${name}`}
          className="animate-fade-in fixed inset-0 z-50 flex flex-col bg-ink/95 p-4 text-white backdrop-blur-sm sm:p-6"
          onClick={() => setLightbox(false)}
        >
          <div className="flex items-center justify-between gap-4 pb-3" onClick={(e) => e.stopPropagation()}>
            <p className="truncate text-sm font-medium text-white/85">
              {name} {total > 1 && <span className="ml-2 text-xs text-white/55 tabular-nums">({active + 1}/{total})</span>}
            </p>
            <button
              type="button"
              onClick={() => setLightbox(false)}
              aria-label="Đóng xem ảnh"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <CloseIcon size={20} />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {total > 1 && (
              <button
                type="button"
                onClick={prev}
                aria-label="Ảnh trước"
                className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white backdrop-blur-xs transition-colors hover:bg-white/25 sm:left-4"
              >
                <ChevronLeftIcon size={20} />
              </button>
            )}

            <div className="max-h-[78vh] max-w-[92vw] overflow-hidden rounded-xl sm:max-w-[72vh]">
              <SanityImg
                key={`lb-${active}`}
                image={current}
                aspect={4 / 5}
                width={1600}
                sizes="92vw"
                alt={current.alt || name}
                className="max-h-[78vh] w-auto object-contain"
              />
            </div>

            {total > 1 && (
              <button
                type="button"
                onClick={next}
                aria-label="Ảnh sau"
                className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white backdrop-blur-xs transition-colors hover:bg-white/25 sm:right-4"
              >
                <ChevronRightIcon size={20} />
              </button>
            )}
          </div>

          {total > 1 && (
            <div className="mt-4 flex justify-center gap-2 overflow-x-auto pb-1" onClick={(e) => e.stopPropagation()}>
              {images.map((img, i) => (
                <button
                  key={`lb-thumb-${img.asset._ref}-${i}`}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Chọn ảnh ${i + 1}`}
                  className={`h-14 w-11 shrink-0 overflow-hidden rounded-md transition-all ${
                    i === active ? 'ring-2 ring-white' : 'opacity-45 hover:opacity-80'
                  }`}
                >
                  <SanityImg image={img} aspect={4 / 5} width={120} sizes="48px" alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}
