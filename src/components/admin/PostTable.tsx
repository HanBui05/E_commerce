'use client'
import Link from 'next/link'
import { useOptimistic, useState, useTransition } from 'react'
import { deletePostAction, togglePostAction } from '@/app/admin/(panel)/actions/posts'

export type PostRow = { _id: string; title: string; slug: string; visible: boolean; publishedAt?: string; hasCover: boolean }

export function PostTable({ rows }: { rows: PostRow[] }) {
  const [message, setMessage] = useState<string>()
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-white px-6 py-14 text-center text-sm text-ink-2">
        Chưa có bài viết nào khớp.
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
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-border bg-surface text-xs font-semibold text-ink-2">
            <tr>
              <th className="px-4 py-3.5">Bài viết</th>
              <th className="px-4 py-3.5">Ngày đăng</th>
              <th className="px-4 py-3.5">Trạng thái</th>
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

function Row({ row, onError }: { row: PostRow; onError: (m?: string) => void }) {
  const [visible, setOptimistic] = useOptimistic(row.visible)
  const [, start] = useTransition()
  const toggle = () =>
    start(async () => {
      onError(undefined)
      setOptimistic(!visible)
      const r = await togglePostAction(row._id, !visible)
      if (!r.ok) onError(`${row.title}: ${r.error}`)
    })
  const remove = () =>
    confirm(`Xóa bài "${row.title}"? Không thể hoàn tác.`) &&
    start(async () => {
      const r = await deletePostAction(row._id, row.slug)
      if (!r.ok) onError(`${row.title}: ${r.error}`)
    })
  return (
    <tr className="transition-colors hover:bg-surface/50">
      <td className="px-4 py-3.5">
        <Link href={`/admin/blog/${row._id}`} className="font-medium text-ink transition-colors hover:text-accent hover:underline">
          {row.title}
        </Link>
        {!row.hasCover && <p className="mt-0.5 text-xs font-medium text-danger">Chưa có ảnh bìa</p>}
      </td>
      <td className="px-4 py-3.5 text-ink-2 tabular-nums">
        {row.publishedAt ? row.publishedAt.slice(0, 10).split('-').reverse().join('/') : '—'}
      </td>
      <td className="px-4 py-3.5">
        <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${visible ? 'bg-success-soft text-success' : 'bg-surface-2 text-ink-2'}`}>
          {visible ? 'Đã đăng' : 'Nháp'}
        </span>
      </td>
      <td className="px-4 py-3.5">
        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2">
          <input type="checkbox" role="switch" checked={visible} onChange={toggle} className="h-4.5 w-4.5 rounded accent-[#121316]" />
          <span className="sr-only">Hiển thị {row.title}</span>
        </label>
      </td>
      <td className="px-4 py-3.5 text-right">
        <div className="flex justify-end gap-1.5">
          <Link href={`/admin/blog/${row._id}`} className="inline-flex h-9 items-center rounded-md border border-border bg-white px-3 text-xs font-semibold text-ink hover:border-ink">
            Sửa
          </Link>
          <button type="button" onClick={remove} className="inline-flex h-9 items-center rounded-md px-2.5 text-xs font-semibold text-danger hover:bg-danger-soft">
            Xóa
          </button>
        </div>
      </td>
    </tr>
  )
}
