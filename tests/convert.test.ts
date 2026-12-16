import { describe, expect, it } from 'vitest'
import { portableTextToTiptap, tiptapToPortableText } from '@/lib/richtext/convert'

type Block = Record<string, unknown>
const span = (text: string, marks: string[] = []) => ({ _type: 'span', text, marks })
const h2 = (text: string): Block => ({ _type: 'block', style: 'h2', markDefs: [], children: [span(text)] })
const para = (children: ReturnType<typeof span>[]): Block => ({ _type: 'block', style: 'normal', markDefs: [], children })
const bullet = (items: string[]): Block[] => items.map((t) => ({ _type: 'block', style: 'normal', listItem: 'bullet', level: 1, markDefs: [], children: [span(t)] }))
const numbered = (items: string[]): Block[] => items.map((t) => ({ _type: 'block', style: 'normal', listItem: 'number', level: 1, markDefs: [], children: [span(t)] }))
const quote = (text: string): Block => ({ _type: 'block', style: 'blockquote', markDefs: [], children: [span(text)] })
const img = (ref: string, alt: string, caption: string): Block => ({ _type: 'image', asset: { _type: 'reference', _ref: ref }, alt, caption })
const linkPara = (text: string, href: string): Block => ({ _type: 'block', style: 'normal', markDefs: [{ _type: 'link', _key: 'L', href }], children: [span(text, ['L'])] })

/** Drops every _key so round trips compare on content only. */
const strip = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(strip) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== '_key').map(([k, x]) => [k, strip(x)])) : v

describe('Tiptap ↔ Portable Text', () => {
  it('chuyển qua lại không mất dữ liệu', () => {
    const pt = [
      h2('Chọn da'),
      para([span('Da '), span('thật', ['strong']), span(' và '), span('bền', ['em', 'strong'])]),
      ...bullet(['Một', 'Hai']),
      ...numbered(['Bước 1']),
      quote('Trích dẫn'),
      img('image-a-1x1-jpg', 'alt', 'chú thích'),
    ]
    expect(strip(tiptapToPortableText(portableTextToTiptap(pt as never)))).toEqual(strip(pt))
  })
  it('giữ link, key của markDef khớp với mark của span', () => {
    const out = tiptapToPortableText(portableTextToTiptap([linkPara('Xem', 'https://shopee.vn/a')] as never)) as Block[]
    const b = out[0] as { markDefs: { _key: string; href: string }[]; children: { marks: string[] }[] }
    expect(b.markDefs[0].href).toBe('https://shopee.vn/a')
    expect(b.children[0].marks).toEqual([b.markDefs[0]._key])
  })
  it('bỏ link javascript:', () => {
    const doc = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'x', marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }] }] }] }
    const out = JSON.stringify(tiptapToPortableText(doc))
    expect(out).not.toContain('javascript:')
    expect(out).toContain('"text":"x"')
  })
  it('tài liệu rỗng', () => expect(tiptapToPortableText({ type: 'doc', content: [] })).toEqual([]))
  it('node lạ giữ lại chữ', () => {
    const doc = { type: 'doc', content: [{ type: 'table', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'trong bảng' }] }] }] }
    expect(JSON.stringify(tiptapToPortableText(doc))).toContain('trong bảng')
  })
  it('mọi block và span có _key', () => {
    const out = tiptapToPortableText(portableTextToTiptap([para([span('a')])] as never)) as { _key?: string; children: { _key?: string }[] }[]
    expect(out[0]._key).toBeTruthy()
    expect(out[0].children[0]._key).toBeTruthy()
  })
})
