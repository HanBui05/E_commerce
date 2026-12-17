'use client'
import { useEffect, useRef, useState } from 'react'

type RevealProps = {
  children: React.ReactNode
  className?: string
  delay?: number
  y?: number
}

/**
 * Subtle viewport reveal for content below the fold.
 * Server HTML is always visible (no blank blocks while JS loads); only blocks that start
 * off-screen get hidden after hydration, then settle in when scrolled into view.
 * Reduced-motion users see content immediately via CSS media query in globals.css.
 */
export function Reveal({ children, className = '', delay = 0, y = 22 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'static' | 'hidden' | 'shown'>('static')

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    // Already on screen: leave it as rendered, so nothing pops in. (Also un-hides when Next
    // re-shows a cached page whose effect re-runs while this block is on screen.)
    if (el.getBoundingClientRect().top < window.innerHeight) {
      setState((s) => (s === 'hidden' ? 'shown' : s))
      return
    }
    setState((s) => (s === 'static' ? 'hidden' : s))
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setState('shown')
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -36px 0px', threshold: 0.04 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const style: React.CSSProperties | undefined =
    state === 'static'
      ? undefined
      : {
          opacity: state === 'shown' ? 1 : 0,
          transform: state === 'shown' ? 'none' : `translate3d(0, ${y}px, 0)`,
          transition: `opacity 850ms cubic-bezier(0.25, 0.1, 0.25, 1) ${delay}ms, transform 950ms cubic-bezier(0.22, 0.61, 0.36, 1) ${delay}ms`,
          willChange: state === 'hidden' ? 'opacity, transform' : 'auto',
        }

  return (
    <div ref={ref} className={`reveal-item ${className}`} style={style}>
      {children}
    </div>
  )
}
