'use client'
import Link from 'next/link'
import { useOptimistic, useState, useTransition } from 'react'
import { deletePostAction, togglePostAction } from '@/app/admin/(panel)/actions/posts'

export type PostRow = { _id: string; title: string; slug: string; visible: boolean; publishedAt?: string; hasCover: boolean }

export function PostTable({ rows }: { rows: PostRow[] }) {
  const [message, setMessage] = useState<string>()
  if (rows.length === 0) return <p className="py-10">Chưa có bài viết nào khớp.</p>
  return (
    <>
      {message && <p role="alert" className="mb-4 border border-oxblood bg-white p-3 text-sm text-oxblood">{message}</p>}
      <div className="overflow-x-auto bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-ink/15 text-xs uppercase text-ink-2">
            <tr>
              <th className="p-3">Bài viết</th>
              <th className="p-3">Ngày đăng</th>
              <th className="p-3">Trạng thái</th>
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
    <tr className="border-b border-ink/10">
      <td className="p-3">
        <Link href={`/admin/blog/${row._id}`} className="font-medium hover:underline">{row.title}</Link>
        {!row.hasCover && <p className="text-xs text-oxblood">Chưa có ảnh bìa</p>}
      </td>
      <td className="p-3">{row.publishedAt ? row.publishedAt.slice(0, 10).split('-').reverse().join('/') : '—'}</td>
      <td className="p-3">{visible ? 'Đã đăng' : 'Nháp'}</td>
      <td className="p-3">
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" role="switch" checked={visible} onChange={toggle} className="h-5 w-5" />
          <span className="sr-only">Hiển thị {row.title}</span>
        </label>
      </td>
      <td className="p-3">
        <button type="button" onClick={remove} className="h-11 px-2 text-oxblood underline">Xóa</button>
      </td>
    </tr>
  )
}
