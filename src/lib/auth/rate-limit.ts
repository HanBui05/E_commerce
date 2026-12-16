// shortcut: in-memory Map, so each server instance (or serverless instance) counts separately; move to Upstash/Redis for multi-instance production.
export function createRateLimiter({ max, windowMs }: { max: number; windowMs: number }) {
  const hits = new Map<string, { count: number; start: number }>()
  return {
    hit(key: string, now = Date.now()): { allowed: boolean; retryAfterMs: number } {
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
  }
}
