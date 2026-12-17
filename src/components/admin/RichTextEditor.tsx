'use client'
import Image from '@tiptap/extension-image'
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useEffect, useRef, useState } from 'react'
import { imageUrl } from '@/lib/image'
import { isSafeHref, portableTextToTiptap, tiptapToPortableText, type PortableTextBlock } from '@/lib/richtext/convert'
import { pastedListsToHtml } from '@/lib/richtext/paste'
import { uploadImage } from './ImageManager'

// Images are stored by Sanity asset id; the editor derives the preview src from it.
const SanityImageNode = Image.extend({
  addAttributes() {
    return {
      assetRef: { default: null },
      alt: { default: '' },
      caption: { default: '' },
      src: {
        default: null,
        renderHTML: () => ({}),
      },
    }
  },
  renderHTML({ HTMLAttributes }) {
    const ref = HTMLAttributes.assetRef as string | null
    const src = ref ? imageUrl({ asset: { _ref: ref } }, { width: 900 }) : ''
    return ['img', { src, alt: HTMLAttributes.alt ?? '', title: HTMLAttributes.caption ?? '', 'data-asset-ref': ref ?? '' }]
  },
  parseHTML() {
    return [{ tag: 'img[data-asset-ref]', getAttrs: (el) => ({ assetRef: (el as HTMLElement).getAttribute('data-asset-ref'), alt: (el as HTMLElement).getAttribute('alt') ?? '', caption: (el as HTMLElement).getAttribute('title') ?? '' }) }]
  },
})

type Props = { value?: PortableTextBlock[]; onChange: (blocks: PortableTextBlock[]) => void; allowImages?: boolean; label: string }

export function RichTextEditor({ value, onChange, allowImages, label }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState<string>()
  const editorRef = useRef<Editor | null>(null)
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        strike: false,
        underline: false,
        horizontalRule: false,
        link: { openOnClick: false, autolink: true, isAllowedUri: (url) => isSafeHref(url) },
      }),
      ...(allowImages ? [SanityImageNode] : []),
    ],
    content: portableTextToTiptap(value ?? []),
    editorProps: {
      attributes: { class: 'prose-admin min-h-48 p-4 focus:outline-none text-sm', 'aria-label': label, role: 'textbox', 'aria-multiline': 'true' },
      // Text copied from chat apps or Notes keeps "- " as plain characters; turn those lines into real lists.
      handlePaste: (_view, event) => {
        const data = event.clipboardData
        if (!data || /<(ul|ol)\b/i.test(data.getData('text/html'))) return false
        const html = pastedListsToHtml(data.getData('text/plain'))
        if (!html || !editorRef.current) return false
        editorRef.current.commands.insertContent(html)
        return true
      },
    },
    onUpdate: ({ editor }) => onChange(tiptapToPortableText(editor.getJSON())),
  })
  useEffect(() => {
    editorRef.current = editor
  }, [editor])
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e && {
        bold: e.isActive('bold'),
        italic: e.isActive('italic'),
        h2: e.isActive('heading', { level: 2 }),
        h3: e.isActive('heading', { level: 3 }),
        bullet: e.isActive('bulletList'),
        ordered: e.isActive('orderedList'),
        quote: e.isActive('blockquote'),
        link: e.isActive('link'),
      },
  })

  if (!editor) return <div className="min-h-48 rounded-xl border border-border-strong bg-white" />

  const setLink = () => {
    const prev = editor.getAttributes('link').href as string | undefined
    const href = window.prompt('Đường dẫn (https://… hoặc mailto:…). Để trống để bỏ link.', prev ?? 'https://')
    if (href === null) return
    if (!href.trim()) return editor.chain().focus().unsetLink().run()
    if (!isSafeHref(href)) return window.alert('Link phải bắt đầu bằng https://, http:// hoặc mailto:')
    editor.chain().focus().extendMarkRange('link').setLink({ href: href.trim() }).run()
  }

  const addImage = async (file?: File) => {
    if (!file) return
    setUploading('Đang tải ảnh…')
    try {
      const r = await uploadImage(file)
      const caption = window.prompt('Dòng chữ nhỏ hiện dưới ảnh (không bắt buộc, bấm OK để bỏ qua):', '') ?? ''
      editor.chain().focus().insertContent({ type: 'image', attrs: { assetRef: r.assetRef, alt: caption, caption } }).run()
      setUploading(undefined)
    } catch (e) {
      setUploading((e as Error).message)
    }
  }

  const tools: [string, string, boolean | undefined, () => void][] = [
    ['B', 'In đậm', state?.bold, () => editor.chain().focus().toggleBold().run()],
    ['I', 'In nghiêng', state?.italic, () => editor.chain().focus().toggleItalic().run()],
    ['H2', 'Tiêu đề lớn', state?.h2, () => editor.chain().focus().toggleHeading({ level: 2 }).run()],
    ['H3', 'Tiêu đề nhỏ', state?.h3, () => editor.chain().focus().toggleHeading({ level: 3 }).run()],
    ['• Danh sách', 'Danh sách chấm', state?.bullet, () => editor.chain().focus().toggleBulletList().run()],
    ['1. Danh sách', 'Danh sách đánh số', state?.ordered, () => editor.chain().focus().toggleOrderedList().run()],
    ['“ ”', 'Trích dẫn', state?.quote, () => editor.chain().focus().toggleBlockquote().run()],
    ['Link', 'Chèn hoặc sửa link', state?.link, setLink],
  ]

  return (
    <div className="overflow-hidden rounded-xl border border-border-strong bg-white focus-within:border-ink">
      <div role="toolbar" aria-label={`Định dạng: ${label}`} className="flex flex-wrap gap-1 border-b border-border bg-surface p-1.5">
        {tools.map(([text, aria, active, run]) => (
          <button
            key={aria}
            type="button"
            aria-label={aria}
            aria-pressed={Boolean(active)}
            onClick={run}
            className={`h-9 min-w-9 rounded-md px-2.5 text-xs font-semibold transition-colors ${
              active ? 'bg-ink text-white' : 'text-ink-2 hover:bg-white hover:text-ink'
            }`}
          >
            {text}
          </button>
        ))}
        {allowImages && (
          <>
            <button type="button" aria-label="Chèn ảnh" onClick={() => fileRef.current?.click()} className="h-9 rounded-md px-2.5 text-xs font-semibold text-ink-2 hover:bg-white hover:text-ink">
              + Ảnh
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} onChange={(e) => (addImage(e.target.files?.[0]), (e.target.value = ''))} />
          </>
        )}
      </div>
      {uploading && <p role="status" className="border-b border-border bg-surface/50 px-3 py-1.5 text-xs text-ink-2">{uploading}</p>}
      <EditorContent editor={editor} />
    </div>
  )
}
