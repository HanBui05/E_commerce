// Tiptap JSON (editor) ↔ Portable Text (stored in Sanity). Supported: paragraph, heading 2/3,
// bold, italic, link (http/https/mailto only), bullet/ordered list (one level), blockquote, image.
// Anything else keeps its text and loses its formatting.

export type JSONContent = {
  type?: string
  attrs?: Record<string, unknown>
  content?: JSONContent[]
  marks?: { type: string; attrs?: Record<string, unknown> }[]
  text?: string
}

type Span = { _type: 'span'; _key: string; text: string; marks: string[] }
type MarkDef = { _type: 'link'; _key: string; href: string }
export type TextBlock = {
  _type: 'block'
  _key: string
  style: 'normal' | 'h2' | 'h3' | 'blockquote'
  listItem?: 'bullet' | 'number'
  level?: number
  markDefs: MarkDef[]
  children: Span[]
}
export type ImageBlock = { _type: 'image'; _key: string; asset: { _type: 'reference'; _ref: string }; alt?: string; caption?: string }
export type PortableTextBlock = TextBlock | ImageBlock

const key = () => crypto.randomUUID().replace(/-/g, '').slice(0, 12)

export function isSafeHref(href: unknown): href is string {
  return typeof href === 'string' && /^(https?:\/\/|mailto:)/i.test(href.trim())
}

// ---- Tiptap → Portable Text ------------------------------------------------

function textBlock(nodes: JSONContent[] = [], style: TextBlock['style'], list?: TextBlock['listItem']): TextBlock {
  const markDefs: MarkDef[] = []
  const children: Span[] = []
  for (const n of nodes) {
    if (n.type === 'hardBreak') {
      const last = children[children.length - 1]
      if (last) last.text += '\n'
      else children.push({ _type: 'span', _key: key(), text: '\n', marks: [] })
      continue
    }
    if (n.type !== 'text') {
      const text = plainText(n)
      if (text) children.push({ _type: 'span', _key: key(), text, marks: [] })
      continue
    }
    const marks: string[] = []
    for (const m of n.marks ?? []) {
      if (m.type === 'bold') marks.push('strong')
      else if (m.type === 'italic') marks.push('em')
      else if (m.type === 'link' && isSafeHref(m.attrs?.href)) {
        const href = String(m.attrs!.href).trim()
        let def = markDefs.find((d) => d.href === href)
        if (!def) markDefs.push((def = { _type: 'link', _key: key(), href }))
        marks.push(def._key)
      }
    }
    children.push({ _type: 'span', _key: key(), text: n.text ?? '', marks })
  }
  if (children.length === 0) children.push({ _type: 'span', _key: key(), text: '', marks: [] })
  const block: TextBlock = { _type: 'block', _key: key(), style, markDefs, children }
  if (list) Object.assign(block, { listItem: list, level: 1 })
  return block
}

function plainText(n: JSONContent): string {
  if (n.type === 'text') return n.text ?? ''
  return (n.content ?? []).map(plainText).join(n.type === 'doc' ? '\n' : '')
}

function convertNode(n: JSONContent, out: PortableTextBlock[]) {
  switch (n.type) {
    case 'paragraph':
      out.push(textBlock(n.content, 'normal'))
      return
    case 'heading':
      out.push(textBlock(n.content, n.attrs?.level === 3 ? 'h3' : 'h2'))
      return
    case 'blockquote':
      for (const p of n.content ?? []) out.push(textBlock(p.content, 'blockquote'))
      return
    case 'bulletList':
    case 'orderedList':
      for (const li of n.content ?? []) {
        const paras = (li.content ?? []).filter((c) => c.type === 'paragraph')
        out.push(textBlock(paras.flatMap((p) => p.content ?? []), 'normal', n.type === 'bulletList' ? 'bullet' : 'number'))
      }
      return
    case 'image': {
      const ref = n.attrs?.assetRef
      if (typeof ref !== 'string' || !ref) return
      const img: ImageBlock = { _type: 'image', _key: key(), asset: { _type: 'reference', _ref: ref } }
      if (n.attrs?.alt) img.alt = String(n.attrs.alt)
      if (n.attrs?.caption) img.caption = String(n.attrs.caption)
      out.push(img)
      return
    }
    default: {
      const text = plainText(n)
      if (text.trim()) out.push(textBlock([{ type: 'text', text }], 'normal'))
    }
  }
}

export function tiptapToPortableText(doc: JSONContent): PortableTextBlock[] {
  const out: PortableTextBlock[] = []
  for (const n of doc.content ?? []) convertNode(n, out)
  return out
}

// ---- Portable Text → Tiptap ------------------------------------------------

function inline(block: TextBlock): JSONContent[] {
  const nodes: JSONContent[] = []
  for (const s of block.children ?? []) {
    const marks: NonNullable<JSONContent['marks']> = []
    for (const m of s.marks ?? []) {
      if (m === 'strong') marks.push({ type: 'bold' })
      else if (m === 'em') marks.push({ type: 'italic' })
      else {
        const def = block.markDefs?.find((d) => d._key === m)
        if (def && isSafeHref(def.href)) marks.push({ type: 'link', attrs: { href: def.href } })
      }
    }
    const parts = (s.text ?? '').split('\n')
    parts.forEach((text, i) => {
      if (i > 0) nodes.push({ type: 'hardBreak' })
      if (text) nodes.push(marks.length ? { type: 'text', text, marks } : { type: 'text', text })
    })
  }
  return nodes
}

const para = (content: JSONContent[]): JSONContent => (content.length ? { type: 'paragraph', content } : { type: 'paragraph' })

export function portableTextToTiptap(blocks: PortableTextBlock[] = []): JSONContent {
  const content: JSONContent[] = []
  for (const b of blocks) {
    if (b._type === 'image') {
      content.push({ type: 'image', attrs: { assetRef: b.asset?._ref, alt: b.alt ?? '', caption: b.caption ?? '' } })
      continue
    }
    if (b._type !== 'block') continue
    if (b.listItem) {
      const type = b.listItem === 'number' ? 'orderedList' : 'bulletList'
      const prev = content[content.length - 1]
      const item = { type: 'listItem', content: [para(inline(b))] }
      if (prev?.type === type) prev.content!.push(item)
      else content.push({ type, content: [item] })
      continue
    }
    if (b.style === 'h2' || b.style === 'h3') content.push({ type: 'heading', attrs: { level: b.style === 'h2' ? 2 : 3 }, content: inline(b) })
    else if (b.style === 'blockquote') {
      const prev = content[content.length - 1]
      if (prev?.type === 'blockquote') prev.content!.push(para(inline(b)))
      else content.push({ type: 'blockquote', content: [para(inline(b))] })
    } else content.push(para(inline(b)))
  }
  return { type: 'doc', content }
}
