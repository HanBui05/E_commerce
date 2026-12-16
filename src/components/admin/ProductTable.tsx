'use client'
import Link from 'next/link'
import { useOptimistic, useState, useTransition } from 'react'
import { deleteProductAction, toggleVisibleAction } from '@/app/admin/(panel)/actions/products'
import { formatVnd } from '@/lib/format'
import { imageUrl } from '@/lib/image'
import type { AdminProductRow } from '@/lib/sanity/admin-queries'

export function ProductTable({ rows }: { rows: AdminProductRow[] }) {
  const [message, setMessage] = useState<string>()
  if (rows.length === 0) return <p className="py-10">Không có sản phẩm nào khớp.</p>
  return (
    <>
      {message && (
        <p role="alert" className="mb-4 border border-oxblood bg-white p-3 text-sm text-oxblood">{message}</p>
      )}
      <div className="overflow-x-auto bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-ink/15 text-xs uppercase text-ink-2">
            <tr>
              <th className="p-3">Sản phẩm</th>
              <th className="p-3">Danh mục</th>
              <th className="p-3">Giá</th>
              <th className="p-3">Link sàn</th>
              <th className="p-3">Hiển thị</th>
              <th className="p-3"><span className="sr-only">Thao tác</span></th>
            </tr>
          </thead>
          <tbody>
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
    <tr className="border-b border-ink/10">
      <td className="p-3">
        <div className="flex items-center gap-3">
          {row.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl(row.image, { width: 96, aspect: 4 / 5 })} alt="" width={48} height={60} className="h-15 w-12 object-cover" />
          ) : (
            <span className="flex h-15 w-12 items-center justify-center bg-stone text-[10px] text-ink-2">Chưa ảnh</span>
          )}
          <div>
            <Link href={`/admin/san-pham/${row._id}`} className="font-medium hover:underline">{row.name}</Link>
            {row.sku && <p className="text-xs text-ink-2">{row.sku}</p>}
          </div>
        </div>
      </td>
      <td className="p-3">{row.categoryName ?? '—'}</td>
      <td className="p-3">{formatVnd(row.price)}</td>
      <td className="p-3 text-xs">
        <span className={row.shopeeUrl ? '' : 'text-oxblood'}>Shopee {row.shopeeUrl ? '✓' : '✗'}</span>
        {' · '}
        <span className={row.tiktokUrl ? '' : 'text-oxblood'}>TikTok {row.tiktokUrl ? '✓' : '✗'}</span>
      </td>
      <td className="p-3">
        <button
          type="button"
          role="switch"
          aria-checked={visible}
          aria-label={`Hiển thị ${row.name}`}
          disabled={pending}
          onClick={toggle}
          className={`relative h-7 w-12 rounded-full transition-colors ${visible ? 'bg-ink' : 'bg-ink/25'} disabled:opacity-60`}
        >
          <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${visible ? 'left-6' : 'left-1'}`} />
        </button>
      </td>
      <td className="p-3 text-right">
        <div className="flex justify-end gap-2">
          <Link href={`/admin/san-pham/${row._id}`} className="flex min-h-11 items-center px-2 underline underline-offset-4">Sửa</Link>
          <button type="button" onClick={() => (document.getElementById(dialogId) as HTMLDialogElement).showModal()} className="min-h-11 px-2 text-oxblood underline underline-offset-4">
            Xóa
          </button>
        </div>
        <dialog id={dialogId} className="m-auto max-w-sm p-6 text-left backdrop:bg-black/40">
          <form method="dialog" className="flex flex-col gap-4">
            <p>
              Xóa sản phẩm <strong>{row.name}</strong>? Không thể hoàn tác.
            </p>
            <div className="flex justify-end gap-2">
              <button value="cancel" className="btn btn-ghost">Hủy</button>
              <button value="ok" onClick={remove} className="btn btn-primary">Xóa</button>
            </div>
          </form>
        </dialog>
      </td>
    </tr>
  )
}
