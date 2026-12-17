// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { ColorField, SizeField } from '@/components/admin/VariantFields'

afterEach(cleanup)

function Colors({ initial = [] as { name: string; hex: string }[] }) {
  const [v, setV] = useState(initial)
  return (
    <>
      <ColorField value={v} onChange={setV} />
      <output data-testid="out">{JSON.stringify(v)}</output>
    </>
  )
}
function Sizes({ initial = [] as string[] }) {
  const [v, setV] = useState(initial)
  return (
    <>
      <SizeField value={v} onChange={setV} />
      <output data-testid="out">{JSON.stringify(v)}</output>
    </>
  )
}
const out = () => JSON.parse(screen.getByTestId('out').textContent!)

describe('ColorField', () => {
  it('báo rõ khi chưa có màu', () => {
    render(<Colors />)
    expect(screen.getByText(/Chưa chọn màu nào/)).toBeTruthy()
  })
  it('bấm màu có sẵn thì thêm, bấm lại thì bỏ', () => {
    render(<Colors />)
    const btn = screen.getByRole('button', { name: /^Nâu bò/ })
    fireEvent.click(btn)
    expect(out()).toEqual([{ name: 'Nâu bò', hex: '#a0683a' }])
    expect(btn.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(btn)
    expect(out()).toEqual([])
  })
  it('nhận ra màu có sẵn đã nhập tay (không phân biệt hoa thường)', () => {
    render(<Colors initial={[{ name: 'đen', hex: '#000000' }]} />)
    expect(screen.getByRole('button', { name: /^Đen/ }).getAttribute('aria-pressed')).toBe('true')
  })
})

describe('SizeField', () => {
  it('báo rõ khi chưa có size', () => {
    render(<Sizes />)
    expect(screen.getByText(/Chưa có size nào/)).toBeTruthy()
  })
  it('bấm size gợi ý để thêm và bỏ', () => {
    render(<Sizes />)
    fireEvent.click(screen.getByRole('button', { name: '110 cm' }))
    expect(out()).toEqual(['110 cm'])
    fireEvent.click(screen.getByRole('button', { name: '110 cm' }))
    expect(out()).toEqual([])
  })
  it('gõ size khác rồi Enter, tách dấu phẩy, bỏ trùng', () => {
    render(<Sizes initial={['105 cm']} />)
    const input = screen.getByLabelText('Thêm size khác')
    fireEvent.change(input, { target: { value: '130 cm, 105 cm , 135 cm' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(out()).toEqual(['105 cm', '130 cm', '135 cm'])
    expect((input as HTMLInputElement).value).toBe('')
  })
  it('bấm × để bỏ một size', () => {
    render(<Sizes initial={['105 cm', '130 cm']} />)
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ size 130 cm' }))
    expect(out()).toEqual(['105 cm'])
  })
})

it('size luôn xếp từ bé đến lớn dù bấm theo thứ tự nào', () => {
  render(<Sizes />)
  for (const s of ['120 cm', '100 cm', '110 cm']) fireEvent.click(screen.getByRole('button', { name: s }))
  const input = screen.getByLabelText('Thêm size khác')
  fireEvent.change(input, { target: { value: '95 cm' } })
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(out()).toEqual(['95 cm', '100 cm', '110 cm', '120 cm'])
})
