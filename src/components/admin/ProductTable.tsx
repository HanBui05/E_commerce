'use client'
import Link from 'next/link'
import { useOptimistic, useState, useTransition } from 'react'
import { deleteProductAction, toggleVisibleAction } from '@/app/admin/(panel)/actions/products'
import { formatVnd } from '@/lib/format'
import { imageUrl } from '@/lib/image'
import type { AdminProductRow } from '@/lib/sanity/admin-queries'

export function ProductTable({ rows }: { rows: AdminProductRow[] }) {
  const [message, setMessage] = useState<string>()
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-white px-6 py-14 text-center text-sm text-ink-2">
        Không có sản phẩm nào khớp với bộ lọc hiện tại.
      </div>
    )
  }
  return (
    <>
      {message && (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          {message}
        </p>
      )}
      <div className="overflow-x-auto rounded-xl border border-border bg-white">
        <table className="w-full min-w-[740px] text-left text-sm">
          <thead className="border-b border-border bg-surface text-xs font-semibold text-ink-2">
            <tr>
              <th className="px-4 py-3.5">Sản phẩm</th>
              <th className="px-4 py-3.5">Danh mục</th>
              <th className="px-4 py-3.5">Giá</th>
              <th className="px-4 py-3.5">Link sàn</th>
              <th className="px-4 py-3.5">Hiển thị</th>
              <th className="px-4 py-3.5"><span className="sr-only">Thao tác</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <Row key={r._id} row={r} onError={setMessage} />
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function Row({ row, onError }: { row: AdminProductRow; onError: (m?: string) => void }) {
  const [visible, setOptimistic] = useOptimistic(row.visible)
  const [pending, start] = useTransition()
  const dialogId = `xoa-${row._id}`

  const toggle = () =>
    start(async () => {
      onError(undefined)
      setOptimistic(!visible)
      const r = await toggleVisibleAction(row._id, !visible)
      if (!r.ok) onError(`${row.name}: ${r.error}`)
    })

  const remove = () =>
    start(async () => {
      const r = await deleteProductAction(row._id, row.slug)
      if (!r.ok) onError(`${row.name}: ${r.error}`)
    })

  return (
    <tr className="transition-colors hover:bg-surface/50">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3.5">
          {row.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl(row.image, { width: 96, aspect: 4 / 5 })}
              alt=""
              width={44}
              height={55}
              className="h-14 w-11 shrink-0 rounded-md object-cover ring-1 ring-black/5"
            />
          ) : (
            <span className="flex h-14 w-11 shrink-0 items-center justify-center rounded-md bg-surface-2 text-[11px] text-ink-3">
              Trống
            </span>
          )}
          <div className="min-w-0">
            <Link href={`/admin/san-pham/${row._id}`} className="font-medium text-ink transition-colors hover:text-accent hover:underline">
              {row.name}
            </Link>
            {row.sku && <p className="mt-0.5 text-xs text-ink-3 tabular-nums">{row.sku}</p>}
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-ink-2">{row.categoryName ?? '—'}</td>
      <td className="px-4 py-3 font-medium text-ink tabular-nums">{formatVnd(row.price)}</td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1.5 text-xs font-medium">
          <span
            className={`rounded-md px-2 py-0.5 ${
              row.shopeeUrl ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'
            }`}
          >
            Shopee {row.shopeeUrl ? '✓' : '✗'}
          </span>
          <span
            className={`rounded-md px-2 py-0.5 ${
              row.tiktokUrl ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'
            }`}
          >
            TikTok {row.tiktokUrl ? '✓' : '✗'}
          </span>
        </div>
      </td>
      <td className="px-4 py-3">
        <button
          type="button"
          role="switch"
          aria-checked={visible}
          aria-label={`Hiển thị ${row.name}`}
          disabled={pending}
          onClick={toggle}
          className={`relative h-6 w-11 rounded-full transition-colors ${visible ? 'bg-ink' : 'bg-border-strong'} disabled:opacity-60`}
        >
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-all ${visible ? 'left-5.5' : 'left-0.5'}`} />
        </button>
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex justify-end gap-1.5">
          <Link
            href={`/admin/san-pham/${row._id}`}
            className="inline-flex h-9 items-center rounded-md border border-border bg-white px-3 text-xs font-semibold text-ink transition-colors hover:border-ink"
          >
            Sửa
          </Link>
          <button
            type="button"
            onClick={() => (document.getElementById(dialogId) as HTMLDialogElement).showModal()}
            className="inline-flex h-9 items-center rounded-md border border-transparent px-2.5 text-xs font-semibold text-danger transition-colors hover:bg-danger-soft"
          >
            Xóa
          </button>
        </div>
        <dialog id={dialogId} className="m-auto w-full max-w-sm rounded-2xl border border-border bg-white p-6 text-left shadow-2xl backdrop:bg-ink/45 backdrop:backdrop-blur-[2px]">
          <form method="dialog" className="flex flex-col gap-4">
            <h3 className="font-display text-lg font-semibold text-ink">Xác nhận xóa</h3>
            <p className="text-sm leading-relaxed text-ink-2">
              Xóa sản phẩm <strong className="font-semibold text-ink">{row.name}</strong>? Thao tác này không thể hoàn tác.
            </p>
            <div className="mt-2 flex justify-end gap-2">
              <button value="cancel" className="btn btn-secondary h-10 min-h-10 px-4 text-sm">Hủy</button>
              <button value="ok" onClick={remove} className="btn btn-danger h-10 min-h-10 px-4 text-sm">Xóa sản phẩm</button>
            </div>
          </form>
        </dialog>
      </td>
    </tr>
  )
}
