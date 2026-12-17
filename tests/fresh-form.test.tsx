// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'

let bfcacheId = 'a'
vi.mock('next/navigation', () => ({ useRouter: () => ({ bfcacheId }) }))
const { FreshOnVisit } = await import('@/components/admin/FreshOnVisit')

afterEach(cleanup)

function Draft() {
  const [v, setV] = useState('')
  return <input aria-label="tiêu đề" value={v} onChange={(e) => setV(e.target.value)} />
}

it('mỗi lần bấm vào trang (không phải nút Back) form trống lại', () => {
  const { rerender } = render(<FreshOnVisit><Draft /></FreshOnVisit>)
  fireEvent.change(screen.getByLabelText('tiêu đề'), { target: { value: 'Bài cũ' } })
  rerender(<FreshOnVisit><Draft /></FreshOnVisit>) // same visit (Back/refresh): draft kept
  expect((screen.getByLabelText('tiêu đề') as HTMLInputElement).value).toBe('Bài cũ')
  bfcacheId = 'b' // new visit via a link
  rerender(<FreshOnVisit><Draft /></FreshOnVisit>)
  expect((screen.getByLabelText('tiêu đề') as HTMLInputElement).value).toBe('')
})
