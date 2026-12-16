'use client'
import { useState, useTransition } from 'react'
import type { FormResult } from '@/app/admin/(panel)/actions/site'

/** Runs a server action and exposes Đang lưu… / Đã lưu / error state plus per-field errors. */
export function useSave() {
  const [pending, start] = useTransition()
  const [result, setResult] = useState<FormResult>()
  const run = (fn: () => Promise<FormResult>, onOk?: (r: Extract<FormResult, { ok: true }>) => void) =>
    start(async () => {
      const r = await fn()
      setResult(r)
      if (r.ok) onOk?.(r)
    })
  const err = (k: string) => (result && !result.ok ? result.fieldErrors?.[k] ?? Object.entries(result.fieldErrors ?? {}).find(([key]) => key.startsWith(k + '.'))?.[1] : undefined)
  const message = pending ? 'Đang lưu…' : result ? (result.ok ? 'Đã lưu' : result.error) : ''
  return { pending, result, run, err, message, reset: () => setResult(undefined) }
}
