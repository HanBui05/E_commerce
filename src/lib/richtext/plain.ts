export function portableTextToPlain(blocks: unknown[]): string {
  return (blocks as { _type?: string; children?: { text?: string }[] }[])
    .filter((b) => b?._type === 'block' && Array.isArray(b.children))
    .map((b) => b.children!.map((c) => c.text ?? '').join(''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}
