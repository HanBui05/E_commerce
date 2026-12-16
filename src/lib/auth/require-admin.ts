import 'server-only'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { SESSION_COOKIE, verifySessionToken } from './session'

export async function getAdminSession(): Promise<{ email: string } | null> {
  await connection() // session checks always run per request (token expiry reads the clock)
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  return token ? verifySessionToken(token) : null
}

/** First line of every admin server action and admin page. */
export async function requireAdmin(): Promise<{ email: string }> {
  const session = await getAdminSession()
  if (!session) redirect('/admin/login')
  return session
}
