'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef } from 'react'

/**
 * Back/forward returns to where the visitor was on that page.
 * The browser's own restoration runs on popstate, while the page being left is still on screen
 * (often shorter), so it lands at a clipped position. We save each page's position when leaving
 * it and restore it once the page is shown again.
 */
export function ScrollRestorer() {
  const pathname = usePathname()
  const saved = useRef(new Map<string, number>())
  const here = useRef('')
  const popped = useRef(false)

  useEffect(() => {
    history.scrollRestoration = 'manual'
    here.current = location.pathname + location.search
    const leave = (back: boolean) => {
      saved.current.set(here.current, scrollY)
      if (back) popped.current = true
    }
    // Navigation API (Chrome, Edge, Safari 26+): fires before Next reacts, for links, router.push and Back alike.
    const nav = (window as unknown as { navigation?: EventTarget }).navigation
    const onNavigate = (e: Event) => leave((e as Event & { navigationType?: string }).navigationType === 'traverse')
    // Fallback: a click runs before Next changes the URL; popstate may run after Next re-shows the page,
    // so then the restore happens on the next frame below instead of in the layout effect.
    const onClick = (e: MouseEvent) => (e.target as Element | null)?.closest?.('a[href]') && leave(false)
    const onPop = () => {
      if (here.current === location.pathname + location.search) restore(here.current)
      else popped.current = true
    }
    if (nav) nav.addEventListener('navigate', onNavigate)
    else {
      document.addEventListener('click', onClick, true)
      window.addEventListener('popstate', onPop)
    }
    return () => {
      nav?.removeEventListener('navigate', onNavigate)
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('popstate', onPop)
      history.scrollRestoration = 'auto'
    }
  }, [])

  useLayoutEffect(() => {
    const key = location.pathname + location.search
    here.current = key
    if (!popped.current) return
    popped.current = false
    restore(key)
  }, [pathname])

  return null

  function restore(key: string) {
    const top = saved.current.get(key) ?? 0
    // Two frames: let the re-shown page lay out first.
    requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo({ top, behavior: 'instant' })))
  }
}
