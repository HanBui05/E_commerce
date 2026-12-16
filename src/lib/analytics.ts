type GtagWindow = Window & { gtag?: (cmd: 'event', name: string, params: Record<string, string>) => void }

export function trackEvent(name: 'click_buy' | 'click_contact', params: Record<string, string>): void {
  if (typeof window === 'undefined') return
  ;(window as GtagWindow).gtag?.('event', name, params)
}
