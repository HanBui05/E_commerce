// Usage: npm run seed   (needs .env.local with SANITY_PROJECT_ID, SANITY_DATASET, SANITY_WRITE_TOKEN)
// Re-runnable: every document has a fixed _id and is written with createOrReplace.
import { createClient } from '@sanity/client'
import sharp from 'sharp'
import { buildDocs, placeholderSvg } from './seed-data'

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID!,
  dataset: process.env.SANITY_DATASET!,
  token: process.env.SANITY_WRITE_TOKEN!,
  apiVersion: '2025-02-19',
  useCdn: false,
})

const uploaded = new Map<string, string>()
async function sampleImage(label: string, tone: string, width: number, height: number) {
  const id = `${label}-${tone}-${width}x${height}`
  if (uploaded.has(id)) return uploaded.get(id)!
  const buffer = await sharp(Buffer.from(placeholderSvg(label, tone, width, height))).jpeg({ quality: 85 }).toBuffer()
  const asset = await client.assets.upload('image', buffer, { filename: `${id}.jpg` })
  uploaded.set(id, asset._id)
  return asset._id
}

async function main() {
  const docs = await buildDocs(sampleImage)
  const tx = client.transaction()
  for (const d of docs) tx.createOrReplace(d as { _id: string; _type: string })
  await tx.commit()
  console.log(`Đã tạo/cập nhật ${docs.length} document, ${uploaded.size} ảnh mẫu.`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
