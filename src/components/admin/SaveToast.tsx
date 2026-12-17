'use client'
import { useEffect, useState } from 'react'

type Result = { ok?: boolean; error?: string } | undefined
type Toast = { kind: 'success' | 'warning' | 'error'; title: string; detail?: string }

/** Floating card shown each time a new save result arrives. Success closes itself; errors stay until closed. */
export function SaveToast({ result, success }: { result: Result; success?: Omit<Toast, 'kind'> & { kind?: 'success' | 'warning' } }) {
  const [seen, setSeen] = useState<Result>(undefined)
  const [toast, setToast] = useState<Toast>()

  if (result !== seen) {
    setSeen(result)
    if (result?.ok) setToast({ kind: 'success', title: 'Đã lưu thành công', ...success })
    else if (result?.error) setToast({ kind: 'error', title: 'Chưa lưu được', detail: result.error })
  }

  useEffect(() => {
    if (toast?.kind !== 'success') return
    const t = setTimeout(() => setToast(undefined), 4000)
    return () => clearTimeout(t)
  }, [toast])

  if (!toast) return null
  const style = {
    success: { box: 'border-success/30', icon: 'bg-success text-white', mark: '✓' },
    warning: { box: 'border-accent/40', icon: 'bg-accent text-white', mark: '!' },
    error: { box: 'border-danger/40', icon: 'bg-danger text-white', mark: '!' },
  }[toast.kind]
  return (
    <div
      role={toast.kind === 'error' ? 'alert' : 'status'}
      className={`animate-fade-in fixed left-1/2 top-5 z-50 flex w-[min(92vw,26rem)] -translate-x-1/2 items-start gap-3 rounded-2xl border bg-white p-4 shadow-[0_18px_40px_-12px_rgb(31_24_19/0.35)] ${style.box}`}
    >
      <span aria-hidden className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${style.icon}`}>{style.mark}</span>
      <div className="flex-1 pt-0.5">
        <p className="text-sm font-semibold text-ink">{toast.title}</p>
        {toast.detail && <p className="mt-1 text-sm leading-relaxed text-ink-2">{toast.detail}</p>}
      </div>
      <button type="button" onClick={() => setToast(undefined)} aria-label="Đóng thông báo" className="-m-1 flex h-8 w-8 items-center justify-center rounded-lg text-ink-3 hover:bg-surface hover:text-ink">
        ✕
      </button>
    </div>
  )
}
