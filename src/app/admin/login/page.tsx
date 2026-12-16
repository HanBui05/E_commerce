import type { Metadata } from 'next'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = { title: 'Đăng nhập quản trị', robots: { index: false, follow: false } }

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <h1 className="mb-8 font-display text-4xl">Quản trị</h1>
        <LoginForm />
      </div>
    </main>
  )
}
