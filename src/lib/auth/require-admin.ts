import 'server-only'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { SESSION_COOKIE, verifySessionToken } from './session'

export async function getAdminSession(): Promise<{ email: string } | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  return token ? verifySessionToken(token) : null
}

/** First line of every admin server action and admin page. */
export async function requireAdmin(): Promise<{ email: string }> {
  const session = await getAdminSession()
  if (!session) redirect('/admin/login')
  return session
}
