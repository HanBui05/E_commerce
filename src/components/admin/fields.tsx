// Small form primitives shared by the admin forms.
export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="text-xs text-ink-3">{hint}</span>}
      {error && <span role="alert" className="text-xs font-medium text-danger">{error}</span>}
    </label>
  )
}

export const inputCls =
  'h-11 w-full rounded-lg border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-ink-3 transition-colors focus:border-ink focus:outline-none aria-[invalid=true]:border-danger'

export const textareaCls =
  'w-full rounded-lg border border-border-strong bg-white p-3.5 text-sm text-ink placeholder:text-ink-3 transition-colors focus:border-ink focus:outline-none aria-[invalid=true]:border-danger'

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-white p-5 sm:p-6">
      <h2 className="border-b border-border pb-3 font-display text-base font-semibold text-ink">{title}</h2>
      {children}
    </section>
  )
}

/** "890.000" ↔ 890000 */
export const formatPriceInput = (n: number | null | undefined) => (n ? new Intl.NumberFormat('vi-VN').format(n) : '')
export const parsePriceInput = (s: string) => {
  const digits = s.replace(/\D/g, '')
  return digits ? Number(digits) : null
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm font-medium text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4.5 w-4.5 rounded border-border-strong accent-[#121316]"
      />
      <span>{label}</span>
    </label>
  )
}
