// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { BuyButtons } from '@/components/site/product/BuyButtons'
import { buyLinks } from '@/lib/buy-links'

afterEach(cleanup)

it('có link sàn thì hiện nút Shopee và TikTok đúng link', () => {
  const links = buyLinks({ shopeeUrl: 'https://shopee.vn/abc', tiktokUrl: 'https://vt.tiktok.com/xyz' })
  render(<BuyButtons links={links} zaloUrl="https://zalo.me/0901234567" />)
  expect(screen.getByRole('link', { name: /Shopee/ }).getAttribute('href')).toBe('https://shopee.vn/abc')
  expect(screen.getByRole('link', { name: /TikTok/ }).getAttribute('href')).toBe('https://vt.tiktok.com/xyz')
  expect(screen.queryByRole('link', { name: /Zalo/ })).toBeNull()
})

it('không có link sàn thì hiện nút Zalo', () => {
  render(<BuyButtons links={[]} zaloUrl="https://zalo.me/0901234567" />)
  expect(screen.getByRole('link', { name: /Zalo/ }).getAttribute('href')).toBe('https://zalo.me/0901234567')
})

it('không có gì cả thì báo shop đang cập nhật, không hứa nút Zalo', () => {
  render(<BuyButtons links={[]} />)
  expect(screen.queryByRole('link')).toBeNull()
  expect(document.body.textContent).toContain('đang cập nhật')
})
