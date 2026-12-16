import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth/session'

// First gate only; every admin page and action still calls requireAdmin().
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname === '/admin/login') return NextResponse.next()
  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (token && (await verifySessionToken(token))) return NextResponse.next()
  return NextResponse.redirect(new URL('/admin/login', request.url))
}

// /api/admin is left out on purpose: proxy buffers bodies only up to 10MB and uploads go to 15MB.
// The upload route checks the session itself.
export const config = { matcher: ['/admin/:path*'] }
