// Small form primitives shared by the admin forms.
export function Field({ label, error, hint, help, children }: { label: string; error?: string; hint?: React.ReactNode; help?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="flex items-center gap-1.5 font-medium text-ink">
        {label}
        {help && <HelpTip text={help} />}
      </span>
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

export function Section({ title, help, optional, children }: { title: string; help?: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-white p-5 sm:p-6">
      <h2 className="flex items-center gap-2 border-b border-border pb-3 font-display text-base font-semibold text-ink">
        {title}
        {help && <HelpTip text={help} />}
        {optional && <span className="ml-auto rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-ink-3">Không bắt buộc</span>}
      </h2>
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

/** "?" badge; the hint shows on hover, keyboard focus or tap. */
export function HelpTip({ text }: { text: string }) {
  return (
    <span
      tabIndex={0}
      aria-label={`Hướng dẫn: ${text}`}
      // Inside a <label>, a click would otherwise focus the input.
      onClick={(e) => e.preventDefault()}
      className="group relative inline-flex h-5 w-5 shrink-0 cursor-help items-center justify-center rounded-full border border-border-strong font-sans text-[11px] font-bold text-ink-3 outline-none hover:border-ink hover:text-ink focus-visible:border-ink focus-visible:text-ink"
    >
      ?
      <span
        role="tooltip"
        className="pointer-events-none invisible absolute left-1/2 top-full z-30 mt-2 w-72 max-w-[80vw] -translate-x-1/2 rounded-lg bg-ink px-3 py-2.5 text-left text-xs font-normal leading-relaxed whitespace-pre-line text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus:visible group-focus:opacity-100"
      >
        {text}
      </span>
    </span>
  )
}
