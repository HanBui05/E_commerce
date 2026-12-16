// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { Price } from '@/components/site/Price'

afterEach(cleanup)

describe('<Price>', () => {
  it('hiện giá, giá gạch và % giảm', () => {
    render(<Price price={890000} compareAt={1090000} />)
    expect(screen.getByText('890.000₫')).toBeTruthy()
    expect(screen.getByText('1.090.000₫')).toBeTruthy()
    expect(screen.getByText('-18%')).toBeTruthy()
  })
  it('không có giá gạch thì không hiện giá gạch và % giảm', () => {
    const { container } = render(<Price price={890000} compareAt={null} />)
    expect(container.querySelector('s')).toBeNull()
    expect(screen.queryByText(/%/)).toBeNull()
  })
  it('hiện dòng giá tham khảo khi showNote', () => {
    render(<Price price={890000} showNote />)
    expect(screen.getByText(/Giá tham khảo/)).toBeTruthy()
  })
})
