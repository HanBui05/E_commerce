// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { VariantPrice, VariantProvider, VariantSku } from '@/components/site/product/VariantContext'
import { VariantPicker } from '@/components/site/product/VariantPicker'

afterEach(cleanup)

const colors = [{ name: 'Đen', hex: '#111111' }, { name: 'Nâu', hex: '#6b4426' }]
const sizes = ['105 cm', '120 cm']
const variants = [
  { color: 'Đen', size: '105 cm', sku: 'TL-DEN-105', available: true },
  { color: 'Đen', size: '120 cm', sku: 'TL-DEN-120', available: false },
  { color: 'Nâu', size: '105 cm', sku: 'TL-NAU-105', available: true },
  { color: 'Nâu', size: '120 cm', sku: 'TL-NAU-120', price: 520000, available: true },
]
const page = () =>
  render(
    <VariantProvider colors={colors} sizes={sizes} variants={variants}>
      <VariantPrice price={450000} />
      <VariantSku sku="TL" />
      <VariantPicker colors={colors} sizes={sizes} />
    </VariantProvider>,
  )

it('chọn màu và size thì giá và mã đổi theo đúng dòng trong bảng phân loại', async () => {
  page()
  expect(document.body.textContent).toMatch(/450\.000/)
  expect(document.body.textContent).toContain('Mã SP: TL-DEN-105')
  fireEvent.click(screen.getByLabelText('Nâu'))
  fireEvent.click(screen.getByLabelText(/120 cm/))
  await waitFor(() => expect(document.body.textContent).toMatch(/520\.000/))
  expect(document.body.textContent).toContain('Mã SP: TL-NAU-120')
})

it('phân loại hết hàng thì nút size bị khoá và ghi Hết hàng', () => {
  page()
  const sold = screen.getByLabelText(/120 cm/) as HTMLInputElement
  expect(sold.disabled).toBe(true)
  expect(document.body.textContent).toContain('Hết hàng')
  // Same size in another color is still for sale.
  fireEvent.click(screen.getByLabelText('Nâu'))
  expect((screen.getByLabelText(/120 cm/) as HTMLInputElement).disabled).toBe(false)
})

it('sản phẩm cũ chưa có màu/size/bảng (Sanity trả null) vẫn hiện giá', () => {
  render(
    <VariantProvider colors={null} sizes={null} variants={null}>
      <VariantPrice price={450000} />
    </VariantProvider>,
  )
  expect(document.body.textContent).toMatch(/450\.000/)
})

it('ví (lựa chọn không phải số đo) hiện tiêu đề "Kiểu dáng", thắt lưng hiện "Chiều dài"', () => {
  render(
    <VariantProvider sizes={['Ví ngang', 'Ví đứng']}>
      <VariantPicker sizes={['Ví ngang', 'Ví đứng']} />
    </VariantProvider>,
  )
  expect(document.body.textContent).toContain('Kiểu dáng')
  expect(document.body.textContent).not.toContain('Chiều dài')
  cleanup()
  page()
  expect(document.body.textContent).toContain('Chiều dài')
})

it('sản phẩm chỉ có màu (ví không chia kiểu): màu hết hàng bị khoá', () => {
  const cs = [{ name: 'Đen', hex: '#111111' }, { name: 'Nâu', hex: '#6b4426' }]
  const vs = [{ color: 'Đen', size: '', sku: 'A', available: true }, { color: 'Nâu', size: '', sku: 'B', available: false }]
  render(
    <VariantProvider colors={cs} variants={vs}>
      <VariantPicker colors={cs} />
    </VariantProvider>,
  )
  expect((screen.getByLabelText(/Nâu/) as HTMLInputElement).disabled).toBe(true)
  expect((screen.getByLabelText(/Đen/) as HTMLInputElement).disabled).toBe(false)
})
