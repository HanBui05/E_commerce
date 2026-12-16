'use client'
import { useActionState, useState } from 'react'
import { loginAction, type LoginState } from './actions'

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {})
  const [showHelp, setShowHelp] = useState(false)
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
        <span>Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="username"
          placeholder="admin@example.com"
          className="h-11 rounded-lg border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
        <span>Mật khẩu</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
          className="h-11 rounded-lg border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
        />
      </label>
      {state.error && (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-primary mt-1 h-11 w-full disabled:opacity-60">
        {pending ? 'Đang đăng nhập…' : 'Đăng nhập'}
      </button>
      <button
        type="button"
        onClick={() => setShowHelp((v) => !v)}
        className="min-h-10 self-center text-xs font-medium text-ink-2 transition-colors hover:text-ink hover:underline"
      >
        Quên mật khẩu?
      </button>
      {showHelp && (
        <p className="rounded-lg border border-border bg-surface p-3 text-xs leading-relaxed text-ink-2">
          Liên hệ người quản trị kỹ thuật để đặt lại mật khẩu (chạy lệnh{' '}
          <code className="rounded bg-white px-1 py-0.5 text-ink">npm run hash-password</code> và cập nhật biến{' '}
          <code className="rounded bg-white px-1 py-0.5 text-ink">ADMIN_PASSWORD_HASH</code>).
        </p>
      )}
    </form>
  )
}
