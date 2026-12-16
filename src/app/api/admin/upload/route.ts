import { getAdminSession } from '@/lib/auth/require-admin'
import { writeClient } from '@/lib/sanity/client'
import { stripMetadata } from '@/lib/strip-metadata'
import { checkUpload } from '@/lib/upload-rules'

export async function POST(request: Request) {
  if (!(await getAdminSession())) return Response.json({ error: 'Phiên đăng nhập đã hết hạn, hãy đăng nhập lại.' }, { status: 401 })

  const form = await request.formData().catch(() => null)
  const file = form?.get('file')
  if (!(file instanceof File)) return Response.json({ error: 'Không nhận được file ảnh.' }, { status: 400 })
  const check = checkUpload(file)
  if (!check.ok) return Response.json({ error: check.error }, { status: 400 })

  try {
    const { buffer, width, height } = await stripMetadata(Buffer.from(await file.arrayBuffer()), file.type)
    const asset = await writeClient().assets.upload('image', buffer, { filename: file.name, contentType: file.type })
    return Response.json({ assetRef: asset._id, width, height, lqip: asset.metadata?.lqip ?? null })
  } catch (e) {
    console.error('[upload]', e)
    return Response.json({ error: 'Không đọc được ảnh hoặc upload thất bại. Thử lại với ảnh khác.' }, { status: 500 })
  }
}
