'use client'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { imageUrl } from '@/lib/image'
import type { Banner, Category } from '@/lib/sanity/types'
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from './Icons'

type Props = {
  banners: Banner[]
  shopName: string
  categories: Category[]
}

const SLIDE_MS = 6500

export function HeroBanner({ banners, shopName, categories }: Props) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const total = banners.length
  const active = banners[index]

  const next = useCallback(() => {
    if (total > 1) setIndex((i) => (i + 1) % total)
  }, [total])

  const prev = useCallback(() => {
    if (total > 1) setIndex((i) => (i - 1 + total) % total)
  }, [total])

  useEffect(() => {
    if (total <= 1 || paused) return
    const id = window.setInterval(next, SLIDE_MS)
    return () => window.clearInterval(id)
  }, [total, paused, next])

  const primaryHref = active?.link || '/san-pham'
  const secondaryCat = categories[0]

  return (
    <section
      aria-label="Banner nổi bật"
      className="mx-auto max-w-[1320px] px-4 pt-4 sm:px-6 lg:px-8 lg:pt-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="group relative overflow-hidden rounded-2xl bg-ink">
        <div className="relative min-h-[450px] w-full sm:min-h-[480px] lg:h-[540px]">
          {total > 0 ? (
            banners.map((b, i) => (
              <div
                key={b._id}
                aria-hidden={i !== index}
                className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                  i === index ? 'z-0 opacity-100' : 'pointer-events-none z-0 opacity-0'
                }`}
              >
                <picture>
                  <source media="(min-width: 768px)" srcSet={imageUrl(b.imageDesktop, { width: 1920, aspect: 1920 / 800 })} />
                  <img
                    src={imageUrl(b.imageMobile ?? b.imageDesktop, { width: 900, aspect: 3 / 4 })}
                    alt={b.alt}
                    fetchPriority={i === 0 ? 'high' : 'auto'}
                    className="h-full w-full object-cover"
                  />
                </picture>
              </div>
            ))
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#4a2e1c] via-[#2a1a10] to-[#160e09]">
              <div className="absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-[#b06a35]/35 blur-3xl" />
            </div>
          )}

          {/* Readability scrim, only needed over photos */}
          {banners.length > 0 && (
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/45 to-ink/15 md:bg-gradient-to-r md:from-ink/85 md:via-ink/45 md:to-transparent" />
          )}

          {/* Content overlay */}
          <div className="relative z-10 flex min-h-[450px] flex-col justify-end p-6 sm:min-h-[480px] sm:p-10 lg:h-[540px] lg:justify-center lg:p-14">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-white/75">{shopName} · Thắt lưng &amp; ví da nam</p>

              <h1 className="mt-2.5 font-display text-3xl font-semibold leading-[1.16] tracking-[-0.015em] text-white sm:text-4xl lg:text-[2.85rem]">
                Thắt lưng &amp; ví da chuẩn dáng dùng mỗi ngày
              </h1>

              <p className="mt-3.5 max-w-md text-sm leading-relaxed text-white/80 sm:text-[0.95rem]">
                Ảnh thật nhiều góc, bảng đo chiều dài chi tiết và thông số từng mẫu. Đặt mua trực tiếp qua gian hàng Shopee hoặc TikTok Shop chính hãng.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={primaryHref}
                  className="btn h-12 rounded-lg bg-white px-6 text-sm font-semibold text-ink shadow-sm hover:bg-surface"
                >
                  <span>Khám phá sản phẩm</span>
                  <ArrowRightIcon size={16} />
                </Link>
                {secondaryCat ? (
                  <Link
                    href={`/danh-muc/${secondaryCat.slug}`}
                    className="btn h-12 rounded-lg border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-xs hover:border-white/60 hover:bg-white/20"
                  >
                    Xem {secondaryCat.name.toLowerCase()}
                  </Link>
                ) : (
                  <Link
                    href="/gioi-thieu"
                    className="btn h-12 rounded-lg border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-xs hover:border-white/60 hover:bg-white/20"
                  >
                    Về chúng tôi
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Slide controls when > 1 banner */}
          {total > 1 && (
            <>
              <div className="absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100 md:flex">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Banner trước"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-ink/45 text-white backdrop-blur-sm transition-colors hover:bg-ink/75"
                >
                  <ChevronLeftIcon size={18} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Banner tiếp theo"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-ink/45 text-white backdrop-blur-sm transition-colors hover:bg-ink/75"
                >
                  <ChevronRightIcon size={18} />
                </button>
              </div>

              <div className="absolute bottom-5 right-6 z-20 flex items-center gap-2 sm:bottom-7 sm:right-10">
                {banners.map((b, i) => (
                  <button
                    key={b._id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Chuyển đến banner ${i + 1}`}
                    aria-current={i === index}
                    className="relative h-1.5 w-9 overflow-hidden rounded-full bg-white/30 transition-all hover:bg-white/50"
                  >
                    {i === index && (
                      <span
                        key={`${index}-${paused}`}
                        className="absolute inset-0 origin-left bg-white"
                        style={
                          paused
                            ? undefined
                            : { animation: `heroProgress ${SLIDE_MS}ms linear forwards` }
                        }
                      />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
