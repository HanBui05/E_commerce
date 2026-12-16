'use client'
import { useActionState, useState } from 'react'
import { loginAction, type LoginState } from './actions'

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {})
  const [showHelp, setShowHelp] = useState(false)
  return (
    <form action={action} className="flex flex-col gap-5">
      <label className="flex flex-col gap-1.5 text-sm">
        Email
        <input name="email" type="email" required autoComplete="username" className="h-12 border border-ink/30 bg-white px-3 text-base" />
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        Mật khẩu
        <input name="password" type="password" required autoComplete="current-password" className="h-12 border border-ink/30 bg-white px-3 text-base" />
      </label>
      {state.error && (
        <p role="alert" className="text-sm font-medium text-oxblood">{state.error}</p>
      )}
      <button type="submit" disabled={pending} className="btn btn-dark disabled:opacity-60">
        {pending ? 'Đang đăng nhập…' : 'Đăng nhập'}
      </button>
      <button type="button" onClick={() => setShowHelp((v) => !v)} className="min-h-11 self-start text-sm underline underline-offset-4">
        Quên mật khẩu?
      </button>
      {showHelp && (
        <p className="text-sm text-ink-2">
          Liên hệ người quản trị kỹ thuật để đặt lại mật khẩu (chạy lệnh <code>npm run hash-password</code> và cập nhật biến <code>ADMIN_PASSWORD_HASH</code>).
        </p>
      )}
    </form>
  )
}
