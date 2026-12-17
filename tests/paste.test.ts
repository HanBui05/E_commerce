import { describe, expect, it } from 'vitest'
import { pastedListsToHtml } from '@/lib/richtext/paste'

describe('dán chữ có gạch đầu dòng', () => {
  it('không có dòng danh sách thì để trình soạn thảo tự xử lý', () => {
    expect(pastedListsToHtml('Dòng một\nDòng hai')).toBeNull()
  })
  it('gom các dòng "- " liền nhau thành một danh sách chấm tròn', () => {
    expect(pastedListsToHtml('Đặc điểm\n- Da bò\n• Khóa <thép>\n\nBảo quản')).toBe(
      '<p>Đặc điểm</p><ul><li><p>Da bò</p></li><li><p>Khóa &lt;thép&gt;</p></li></ul><p>Bảo quản</p>',
    )
  })
  it('dòng "1. " thành danh sách số', () => {
    expect(pastedListsToHtml('1. Đo eo\r\n2) Cộng 25 cm')).toBe('<ol><li><p>Đo eo</p></li><li><p>Cộng 25 cm</p></li></ol>')
  })
})
