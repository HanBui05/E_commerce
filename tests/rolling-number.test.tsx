// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { RollingPrice } from '@/components/site/RollingPrice'

afterEach(cleanup)

it('đọc được đúng giá (cho trình đọc màn hình), các cột số dừng đúng chữ số', () => {
  const { container } = render(<RollingPrice value={450000} />)
  expect(container.querySelector('.sr-only')?.textContent).toBe('450.000₫')
  const cols = [...container.querySelectorAll<HTMLElement>('[data-digit]')]
  expect(cols.map((c) => c.dataset.digit).join('')).toBe('450000')
  expect(cols[0].style.transform).toBe('translateY(-40%)')
})

it('giá đổi độ dài thì cột hàng đơn vị vẫn là cột cũ (cuộn tại chỗ, không nhảy)', () => {
  const { container, rerender } = render(<RollingPrice value={450000} />)
  const last = () => [...container.querySelectorAll('[data-digit]')].at(-1)
  const before = last()
  rerender(<RollingPrice value={1050005} />)
  expect(last()).toBe(before)
  expect(container.querySelector('.sr-only')?.textContent).toBe('1.050.005₫')
})
