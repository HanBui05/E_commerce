// @vitest-environment jsdom
import { act, render } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

let pathname = '/'
vi.mock('next/navigation', () => ({ usePathname: () => pathname }))
const { ScrollRestorer } = await import('@/components/site/ScrollRestorer')

afterEach(() => vi.restoreAllMocks())

test('Back returns to where the visitor was on the previous page', async () => {
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => (cb(0), 0))
  const view = render(<><ScrollRestorer /><a href="#">x</a></>)

  // Leave the home page from 1200px down via a link.
  Object.defineProperty(window, 'scrollY', { value: 1200, configurable: true })
  view.getByText('x').click()
  history.pushState({}, '', '/san-pham')
  pathname = '/san-pham'
  view.rerender(<><ScrollRestorer /><a href="#">x</a></>)
  expect(scrollTo).not.toHaveBeenCalled()

  // Browser Back.
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
  history.pushState({}, '', '/')
  act(() => void window.dispatchEvent(new PopStateEvent('popstate')))
  pathname = '/'
  view.rerender(<><ScrollRestorer /><a href="#">x</a></>)
  expect(scrollTo).toHaveBeenLastCalledWith({ top: 1200, behavior: 'instant' })
})
