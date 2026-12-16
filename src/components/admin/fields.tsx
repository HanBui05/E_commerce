// Small form primitives shared by the admin forms.
export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium">{label}</span>
      {children}
      {hint && <span className="text-xs text-ink-2">{hint}</span>}
      {error && <span role="alert" className="text-xs font-medium text-oxblood">{error}</span>}
    </label>
  )
}

export const inputCls = 'h-11 border border-ink/25 bg-white px-3 text-base aria-[invalid=true]:border-oxblood'

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 bg-white/60 p-4 md:p-5">
      <h2 className="text-base font-semibold">{title}</h2>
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
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-[#16181b]" />
      {label}
    </label>
  )
}
