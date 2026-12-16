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
const uploads = new Map<string, Buffer>()
type Doc = Record<string, unknown> & { _id: string }

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

function readBody(req: import('node:http').IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

const rev = () => Math.random().toString(36).slice(2, 12)

// Subset of the Sanity mutation API used by src/lib/sanity/mutations.ts.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- loosely typed mock of an external API
function applyMutations(dataset: Doc[], mutations: Record<string, any>[]) {
  const results: { id: string; operation: string; document?: Doc }[] = []
  const now = new Date().toISOString()
  const find = (id: string) => dataset.findIndex((d) => d._id === id)
  for (const m of mutations) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [op, body] = Object.entries(m)[0] as [string, any]
    if (op === 'create' || op === 'createOrReplace' || op === 'createIfNotExists') {
      const id = body._id ?? `${body._type}-${rev()}`
      const i = find(id)
      if (op === 'create' && i >= 0) throw new HttpError(409, `Document ${id} already exists`)
      if (op === 'createIfNotExists' && i >= 0) continue
      const doc = { ...body, _id: id, _rev: rev(), _createdAt: i >= 0 ? dataset[i]._createdAt : now, _updatedAt: now }
      if (i >= 0) dataset[i] = doc
      else dataset.push(doc)
      results.push({ id, operation: 'create', document: doc })
    } else if (op === 'delete') {
      const i = find(body.id)
      if (i >= 0) dataset.splice(i, 1)
      results.push({ id: body.id, operation: 'delete' })
    } else if (op === 'patch') {
      const i = find(body.id)
      if (i < 0) throw new HttpError(404, `Document ${body.id} not found`)
      const doc = { ...dataset[i] }
      const ifRev = body.ifRevisionID ?? body.ifRevisionId // the client sends ifRevisionID
      if (ifRev && ifRev !== doc._rev) throw new HttpError(409, `Document ${body.id} has unexpected revision ID`)
      for (const [k, v] of Object.entries(body.setIfMissing ?? {})) if (doc[k] === undefined) doc[k] = v
      for (const [k, v] of Object.entries(body.set ?? {})) doc[k] = v
      for (const path of body.unset ?? []) {
        const f = String(path).match(/^(\w+)\[_ref == "([^"]+)"\]$/)
        if (f) doc[f[1]] = ((doc[f[1]] as { _ref: string }[]) ?? []).filter((r) => r._ref !== f[2])
        else delete doc[path]
      }
      doc._rev = rev()
      doc._updatedAt = now
      dataset[i] = doc
      results.push({ id: body.id, operation: 'update', document: doc })
    } else throw new HttpError(400, `Mock does not support ${op}`)
  }
  return results
}


async function main() {
  const dataset = (await buildDocs(async (label, tone, width, height) => {
    const hash = createHash('sha1').update(`${label}${tone}${width}x${height}`).digest('hex').slice(0, 24)
    images.set(hash, { label, tone })
    return `image-${hash}-${width}x${height}-jpg`
  })).map((d) => ({ ...d, _rev: rev(), _createdAt: '2026-12-01T00:00:00Z', _updatedAt: "2026-12-01T00:00:00Z" })) as unknown as Doc[]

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
      if (url.pathname.includes('/data/mutate/') && req.method === 'POST') {
        const { mutations } = JSON.parse((await readBody(req)).toString())
        // all-or-nothing like a real transaction
        const copy = dataset.map((d) => ({ ...d }))
        const results = applyMutations(copy, mutations)
        dataset.splice(0, dataset.length, ...copy)
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(JSON.stringify({ transactionId: rev(), results, documentIds: results.map((r) => r.id) }))
        return
      }
      if (url.pathname.includes('/assets/images/') && req.method === 'POST') {
        const buf = await readBody(req)
        const meta = await sharp(buf).metadata()
        const w = meta.autoOrient?.width ?? meta.width ?? 1
        const h = meta.autoOrient?.height ?? meta.height ?? 1
        const hash = createHash('sha1').update(buf).digest('hex').slice(0, 24)
        uploads.set(hash, buf)
        const document = { _id: `image-${hash}-${w}x${h}-jpg`, _type: 'sanity.imageAsset', metadata: { dimensions: { width: w, height: h }, lqip: '' } }
        res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ document }))
        return
      }
      // /images/<project>/<dataset>/<hash>-<w>x<h>.jpg?w=&h=
      const m = url.pathname.match(/\/images\/[^/]+\/[^/]+\/([a-f0-9]+)-(\d+)x(\d+)\.\w+$/)
      if (m) {
        const meta = images.get(m[1]) ?? { label: '?', tone: '#444' }
        const w = Number(url.searchParams.get('w')) || Number(m[2])
        const h = Number(url.searchParams.get('h')) || Math.round((w * Number(m[3])) / Number(m[2]))
        const uploaded = uploads.get(m[1])
        const fx = Number(url.searchParams.get('fp-x') ?? 0.5)
        const fy = Number(url.searchParams.get('fp-y') ?? 0.5)
        const buf = uploaded
          ? await cropAround(uploaded, w, h, fx, fy)
          : await sharp(Buffer.from(placeholderSvg(meta.label, meta.tone, w, h))).jpeg({ quality: 80 }).toBuffer()
        res.writeHead(200, { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=3600' })
        res.end(buf)
        return
      }
      res.writeHead(404).end()
    } catch (e) {
      if (e instanceof HttpError) {
        res.writeHead(e.status, { 'content-type': 'application/json' }).end(JSON.stringify({ error: { description: e.message, type: 'mutationError' } }))
        return
      }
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
    // Demo login: admin@example.com / demo-admin-123
    ADMIN_EMAIL: 'admin@example.com',
    ADMIN_PASSWORD_HASH: '$2b$12$nEDbdHYN10l8A/f8r1IoHePHMz.bJtV7NHPhkrkrZjDB.aWEdttV2',
    SESSION_SECRET: 'demo-session-secret-not-for-production-use',
    NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
  }
  const next = spawn("npx next dev -p 3000", { env, stdio: "inherit", shell: true })
  next.on('exit', (code) => process.exit(code ?? 0))
}

// Rough focal-point crop, enough to check hotspots visually.
async function cropAround(buf: Buffer, w: number, h: number, fx: number, fy: number) {
  const img = sharp(buf).rotate()
  const { width = w, height = h } = await img.metadata()
  const scale = Math.max(w / width, h / height)
  const sw = Math.round(width * scale)
  const sh = Math.round(height * scale)
  const left = Math.min(Math.max(Math.round(fx * sw - w / 2), 0), sw - w)
  const top = Math.min(Math.max(Math.round(fy * sh - h / 2), 0), sh - h)
  return sharp(buf).rotate().resize(sw, sh).extract({ left, top, width: w, height: h }).jpeg({ quality: 80 }).toBuffer()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
