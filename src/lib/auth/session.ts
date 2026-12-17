import { jwtVerify, SignJWT } from 'jose'

export const SESSION_COOKIE = 'admin_session'
export const SESSION_MAX_AGE = 7 * 24 * 60 * 60 // seconds

function secret() {
  const s = process.env.SESSION_SECRET
  if (!s || s.length < 32) throw new Error('SESSION_SECRET phải dài ít nhất 32 ký tự')
  // Mixing in the password hash means changing the admin password signs every old session out.
  return new TextEncoder().encode(`${s}:${process.env.ADMIN_PASSWORD_HASH ?? ''}`)
}

export async function createSessionToken(email: string, now = new Date()): Promise<string> {
  const iat = Math.floor(now.getTime() / 1000)
  return new SignJWT({ email }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt(iat).setExpirationTime(iat + SESSION_MAX_AGE).sign(secret())
}

export async function verifySessionToken(token: string, now = new Date()): Promise<{ email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ['HS256'], currentDate: now })
    return typeof payload.email === 'string' ? { email: payload.email } : null
  } catch {
    return null
  }
}
