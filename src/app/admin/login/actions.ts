'use server'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyPassword } from '@/lib/auth/password'
import { clientIp, createRateLimiter } from '@/lib/auth/rate-limit'
import { SESSION_COOKIE, SESSION_MAX_AGE, createSessionToken } from '@/lib/auth/session'
import { getEnv } from '@/lib/env'

const limiter = createRateLimiter({ max: 5, windowMs: 15 * 60_000 })
// There is one account, so also cap failures across all IPs: rotating fake IPs gains nothing.
const accountLimiter = createRateLimiter({ max: 20, windowMs: 15 * 60_000 })
const ACCOUNT = 'admin'
// Valid bcrypt hash of a random string: keeps response time equal when the email is wrong.
const DUMMY_HASH = '$2b$12$svE5jicFyCEYpbU.QH.g4.VIeadrmGXODzDZe5OhoFWMNTRfKB95m'

export type LoginState = { error?: string }

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const ip = clientIp(await headers())
  const limit = limiter.hit(ip)
  const accountLimit = accountLimiter.hit(ACCOUNT)
  if (!accountLimit.allowed) return { error: `Đăng nhập sai quá nhiều lần. Thử lại sau ${Math.ceil(accountLimit.retryAfterMs / 60_000)} phút.` }
  if (!limit.allowed) return { error: `Thử lại sau ${Math.ceil(limit.retryAfterMs / 60_000)} phút.` }

  const env = getEnv()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const emailOk = email === env.ADMIN_EMAIL.toLowerCase()
  const passwordOk = await verifyPassword(password, emailOk ? env.ADMIN_PASSWORD_HASH : DUMMY_HASH)
  if (!emailOk || !passwordOk) return { error: 'Email hoặc mật khẩu không đúng.' }

  limiter.reset(ip)
  accountLimiter.reset(ACCOUNT)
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
