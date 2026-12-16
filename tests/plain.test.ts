import { describe, expect, it } from 'vitest'
import { portableTextToPlain } from '@/lib/richtext/plain'

const block = (text: string) => ({ _type: 'block', _key: text, children: [{ _type: 'span', text: text.slice(0, 3) }, { _type: 'span', text: text.slice(3) }] })

describe('portableTextToPlain', () => {
  it('nối văn bản các block, bỏ qua ảnh', () => {
    expect(portableTextToPlain([block('Xin chào'), { _type: 'image', asset: { _ref: 'x' } }, block('Da thật')])).toBe('Xin chào Da thật')
  })
  it('mảng rỗng', () => expect(portableTextToPlain([])).toBe(''))
})
