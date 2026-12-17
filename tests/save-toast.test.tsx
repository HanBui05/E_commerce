// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { SaveToast } from '@/components/admin/SaveToast'

afterEach(() => (cleanup(), vi.useRealTimers()))

it('lưu xong hiện hộp thông báo rồi tự tắt sau vài giây', () => {
  vi.useFakeTimers()
  const { rerender } = render(<SaveToast result={{}} />)
  expect(screen.queryByRole('status')).toBeNull()
  rerender(<SaveToast result={{ ok: true }} success={{ kind: 'warning', title: 'Đã lưu, nhưng sản phẩm đang ẩn' }} />)
  expect(screen.getByRole('status').textContent).toContain('đang ẩn')
  act(() => vi.advanceTimersByTime(4100))
  expect(screen.getByRole('status')).toBeTruthy() // warnings stay until closed
})

it('lỗi hiện tới khi bấm đóng, lần lưu sau lại hiện', () => {
  const { rerender } = render(<SaveToast result={{ ok: false, error: 'Sửa ô có chữ đỏ' }} />)
  expect(screen.getByRole('alert').textContent).toContain('Sửa ô có chữ đỏ')
  fireEvent.click(screen.getByRole('button', { name: 'Đóng thông báo' }))
  expect(screen.queryByRole('alert')).toBeNull()
  rerender(<SaveToast result={{ ok: true }} />)
  expect(screen.getByRole('status').textContent).toContain('Đã lưu thành công')
})
