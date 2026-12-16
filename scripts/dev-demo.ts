// Usage: npm run dev:demo
// Runs the site with sample data and no Sanity account: a local mock answers GROQ queries
// (evaluated by groq-js over the seed documents) and serves placeholder images.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { evaluate, parse } from 'groq-js'
import sharp from 'sharp'
import { buildDocs, placeholderSvg } from './seed-data'

const PORT = 3999
const images = new Map<string, { label: string; tone: string }>()

async function main() {
  const dataset = await buildDocs(async (label, tone, width, height) => {
    const hash = createHash('sha1').update(`${label}${tone}${width}x${height}`).digest('hex').slice(0, 24)
    images.set(hash, { label, tone })
    return `image-${hash}-${width}x${height}-jpg`
  })

  createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', `http://localhost:${PORT}`)
    try {
      if (url.pathname.includes('/data/query/')) {
        const params: Record<string, unknown> = {}
        for (const [k, v] of url.searchParams) if (k.startsWith('$')) params[k.slice(1)] = JSON.parse(v)
        const query = url.searchParams.get('query') ?? ''
        const result = await (await evaluate(parse(query, { params }), { dataset, params })).get()
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(JSON.stringify({ result, ms: 1, query }))
        return
      }
      // /images/<project>/<dataset>/<hash>-<w>x<h>.jpg?w=&h=
      const m = url.pathname.match(/\/images\/[^/]+\/[^/]+\/([a-f0-9]+)-(\d+)x(\d+)\.\w+$/)
      if (m) {
        const meta = images.get(m[1]) ?? { label: '?', tone: '#444' }
        const w = Number(url.searchParams.get('w')) || Number(m[2])
        const h = Number(url.searchParams.get('h')) || Math.round((w * Number(m[3])) / Number(m[2]))
        const buf = await sharp(Buffer.from(placeholderSvg(meta.label, meta.tone, w, h))).jpeg({ quality: 80 }).toBuffer()
        res.writeHead(200, { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=3600' })
        res.end(buf)
        return
      }
      res.writeHead(404).end()
    } catch (e) {
      console.error('[mock-sanity]', url.pathname, e)
      res.writeHead(500, { 'content-type': 'application/json' }).end(JSON.stringify({ error: String(e) }))
    }
  }).listen(PORT, () => console.log(`[mock-sanity] http://localhost:${PORT} · ${dataset.length} documents`))

  const env = {
    ...process.env,
    SANITY_PROJECT_ID: 'demo',
    SANITY_DATASET: 'production',
    SANITY_READ_TOKEN: 'demo',
    SANITY_WRITE_TOKEN: 'demo',
    SANITY_API_HOST: `http://localhost:${PORT}`,
    NEXT_PUBLIC_SANITY_PROJECT_ID: 'demo',
    NEXT_PUBLIC_SANITY_DATASET: 'production',
    NEXT_PUBLIC_SANITY_CDN_URL: `http://localhost:${PORT}`,
    ADMIN_EMAIL: 'admin@example.com',
    ADMIN_PASSWORD_HASH: '$2b$12$demo.only.not.a.real.hash.................................',
    SESSION_SECRET: 'demo-session-secret-not-for-production-use',
    NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
  }
  const next = spawn("npx next dev -p 3000", { env, stdio: "inherit", shell: true })
  next.on('exit', (code) => process.exit(code ?? 0))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
