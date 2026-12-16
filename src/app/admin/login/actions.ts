'use server'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyPassword } from '@/lib/auth/password'
import { createRateLimiter } from '@/lib/auth/rate-limit'
import { SESSION_COOKIE, SESSION_MAX_AGE, createSessionToken } from '@/lib/auth/session'
import { getEnv } from '@/lib/env'

const limiter = createRateLimiter({ max: 5, windowMs: 15 * 60_000 })
// Valid bcrypt hash of a random string: keeps response time equal when the email is wrong.
const DUMMY_HASH = '$2b$12$svE5jicFyCEYpbU.QH.g4.VIeadrmGXODzDZe5OhoFWMNTRfKB95m'

export type LoginState = { error?: string }

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const limit = limiter.hit(ip)
  if (!limit.allowed) return { error: `Thử lại sau ${Math.ceil(limit.retryAfterMs / 60_000)} phút.` }

  const env = getEnv()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const emailOk = email === env.ADMIN_EMAIL.toLowerCase()
  const passwordOk = await verifyPassword(password, emailOk ? env.ADMIN_PASSWORD_HASH : DUMMY_HASH)
  if (!emailOk || !passwordOk) return { error: 'Email hoặc mật khẩu không đúng.' }

  limiter.reset(ip)
  ;(await cookies()).set(SESSION_COOKIE, await createSessionToken(env.ADMIN_EMAIL), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  })
  redirect('/admin')
}

export async function logoutAction() {
  ;(await cookies()).delete(SESSION_COOKIE)
  redirect('/admin/login')
}
