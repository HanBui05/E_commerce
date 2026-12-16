export function SizeGuide({ rows }: { rows: { waist: string; length: string }[] }) {
  return (
    <details className="group border-y border-ink/15">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-sm font-semibold [&::-webkit-details-marker]:hidden">
        Bảng chọn size thắt lưng
        <span aria-hidden="true" className="text-lg transition-transform group-open:rotate-45">+</span>
      </summary>
      <table className="mb-5 w-full text-left text-sm">
        <thead>
          <tr className="stamp text-ink-2">
            <th className="py-2 font-semibold">Vòng eo</th>
            <th className="py-2 font-semibold">Chọn chiều dài</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.waist} className="border-t border-ink/10">
              <td className="py-2.5">{r.waist}</td>
              <td className="py-2.5 font-medium">{r.length}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}
