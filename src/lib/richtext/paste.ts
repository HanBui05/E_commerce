const BULLET = /^\s*[-•*+]\s+(.*)$/
const NUMBER = /^\s*\d+[.)]\s+(.*)$/
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Plain text with "- " or "1. " lines -> HTML with real lists; null when there are no list lines. */
export function pastedListsToHtml(text: string): string | null {
  const lines = text.split(/\r?\n/)
  if (!lines.some((l) => BULLET.test(l) || NUMBER.test(l))) return null
  let html = ''
  let open: 'ul' | 'ol' | null = null
  for (const line of lines) {
    const m = BULLET.exec(line) ?? NUMBER.exec(line)
    const kind = BULLET.test(line) ? 'ul' : m ? 'ol' : null
    if (open && open !== kind) html += `</${open}>`
    if (kind && open !== kind) html += `<${kind}>`
    open = kind
    if (m) html += `<li><p>${esc(m[1].trim())}</p></li>`
    else if (line.trim()) html += `<p>${esc(line.trim())}</p>`
  }
  return open ? html + `</${open}>` : html
}
