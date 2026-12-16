// shortcut: in-memory Map, so each server instance (or serverless instance) counts separately; move to Upstash/Redis for multi-instance production.
export function createRateLimiter({ max, windowMs }: { max: number; windowMs: number }) {
  const hits = new Map<string, { count: number; start: number }>()
  return {
    hit(key: string, now = Date.now()): { allowed: boolean; retryAfterMs: number } {
      for (const [k, v] of hits) if (now - v.start >= windowMs) hits.delete(k)
      const h = hits.get(key)
      if (!h || now - h.start >= windowMs) {
        hits.set(key, { count: 1, start: now })
        return { allowed: true, retryAfterMs: 0 }
      }
      h.count++
      if (h.count > max) return { allowed: false, retryAfterMs: h.start + windowMs - now }
      return { allowed: true, retryAfterMs: 0 }
    },
    reset(key: string) {
      hits.delete(key)
    },
    size: () => hits.size,
  }
}

/**
 * Client IP as seen by the closest proxy: `x-real-ip` (Vercel, nginx), else the last
 * `x-forwarded-for` hop (Caddy appends it). The first hop is whatever the client wrote.
 */
export function clientIp(h: { get(name: string): string | null }): string {
  const real = h.get('x-real-ip')?.trim()
  if (real) return real
  return h.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown'
}
