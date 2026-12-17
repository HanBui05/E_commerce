// Sample belts and wallets to preview the shop with realistic data.
//   npx tsx --env-file=.env.local scripts/seed-sample.ts         add or refresh the samples
//   npx tsx --env-file=.env.local scripts/seed-sample.ts --xoa   remove every sample (and its images)
// Only touches documents whose _id starts with "sample-" and images named "sample-…": real products stay as they are.
import { createClient } from '@sanity/client'
import sharp from 'sharp'
import { slugify } from '../src/lib/format'
import { fillVariantSkus, syncVariants, type Variant } from '../src/lib/variants'

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID!,
  dataset: process.env.SANITY_DATASET!,
  token: process.env.SANITY_WRITE_TOKEN!,
  apiVersion: '2025-02-19',
  useCdn: false,
})

type Kind = 'belt' | 'wallet'
type Sample = {
  name: string
  kind: Kind
  price: number
  compare?: number
  colors: [name: string, hex: string][]
  sizes: string[]
  /** Price per size/style when it differs from the product price. */
  priceBy?: Record<string, number>
  /** "Color|Size" combinations that are sold out. */
  soldOut?: string[]
  specs: [string, string][]
  intro: string
  bullets: string[]
  featured?: boolean
  isNew?: boolean
}

const BELT_SIZES = ['105 cm', '110 cm', '115 cm', '120 cm']

const BELTS: Sample[] = [
  {
    name: 'Thắt lưng da bò khóa kim cổ điển – bản 3,5 cm', kind: 'belt', price: 420000, compare: 520000,
    colors: [['Đen', '#1E1A17'], ['Nâu bò', '#6B4426']], sizes: BELT_SIZES, soldOut: ['Nâu bò|120 cm'],
    specs: [['Chất liệu', 'Da bò thật nguyên tấm'], ['Bản dây', '3,5 cm'], ['Khóa', 'Khóa kim hợp kim mạ'], ['Đóng gói', 'Hộp giấy kèm túi vải']],
    intro: 'Mẫu khóa kim cơ bản, đi được cả quần âu lẫn quần jean.',
    bullets: ['Da bò lớp 1, càng dùng càng lên màu đẹp', 'Đường may chỉ sáp chắc chắn, không bung', 'Cắt ngắn dây dễ dàng theo vòng eo'],
    featured: true,
  },
  {
    name: 'Thắt lưng khóa tự động mặt trơn – thép không gỉ', kind: 'belt', price: 590000,
    colors: [['Đen', '#1E1A17'], ['Nâu đậm', '#4A2E1E']], sizes: BELT_SIZES,
    specs: [['Chất liệu', 'Da bò nappa'], ['Bản dây', '3,5 cm'], ['Khóa', 'Tự động, thép không gỉ 304'], ['Đóng gói', 'Hộp quà cứng']],
    intro: 'Khóa trượt tự động, chỉnh lỗ theo từng nấc nhỏ nên vừa khít bụng.',
    bullets: ['Mặt khóa thép 304 không gỉ, không bong màu', 'Không đục lỗ trên dây, nhìn liền mạch và lịch sự', 'Hợp đi làm văn phòng, đi tiệc'],
    featured: true, isNew: true,
  },
  {
    name: 'Thắt lưng da vân cá sấu khóa tự động', kind: 'belt', price: 750000, compare: 890000,
    colors: [['Đen', '#1E1A17'], ['Nâu', '#5A3B26']], sizes: BELT_SIZES,
    specs: [['Chất liệu', 'Da bò dập vân cá sấu'], ['Bản dây', '3,5 cm'], ['Khóa', 'Tự động, mạ vàng nhạt'], ['Đóng gói', 'Hộp quà cứng']],
    intro: 'Vân cá sấu dập nổi trên da bò, sang trọng mà vẫn dễ phối đồ.',
    bullets: ['Vân dập sâu, không bong tróc', 'Khóa mạ vàng nhạt, hợp làm quà tặng', 'Có túi giấy và thiệp kèm theo'],
    featured: true,
  },
  {
    name: 'Thắt lưng da lộn bản nhỏ – 3,0 cm', kind: 'belt', price: 380000,
    colors: [['Nâu nhạt', '#8B6A4E'], ['Xám than', '#3D3A38']], sizes: BELT_SIZES,
    specs: [['Chất liệu', 'Da lộn (suede)'], ['Bản dây', '3,0 cm'], ['Khóa', 'Khóa kim mạ bạc'], ['Đóng gói', 'Hộp giấy']],
    intro: 'Bản nhỏ, mềm, hợp quần kaki và phong cách thường ngày.',
    bullets: ['Da lộn mềm, nhẹ', 'Bản 3,0 cm vừa với đỉa quần nhỏ', 'Tránh nước để giữ bề mặt đẹp'],
    isNew: true,
  },
  {
    name: 'Thắt lưng 2 mặt xoay chiều – đen / nâu', kind: 'belt', price: 520000,
    colors: [['Đen – Nâu', '#2B2622']], sizes: BELT_SIZES, soldOut: ['Đen – Nâu|105 cm'],
    specs: [['Chất liệu', 'Da bò hai mặt'], ['Bản dây', '3,5 cm'], ['Khóa', 'Khóa kim xoay 180°'], ['Đóng gói', 'Hộp quà cứng']],
    intro: 'Một chiếc dùng được hai màu: xoay khóa là đổi từ đen sang nâu.',
    bullets: ['Tiết kiệm: 1 thắt lưng = 2 màu', 'Khóa xoay chắc, không lỏng sau thời gian dùng', 'Hợp người hay đi công tác, gọn hành lý'],
  },
  {
    name: 'Thắt lưng da trơn khóa kim bản lớn – 4,0 cm', kind: 'belt', price: 460000,
    colors: [['Nâu bò', '#6B4426'], ['Đen', '#1E1A17']], sizes: [...BELT_SIZES, '125 cm'],
    priceBy: { '125 cm': 490000 },
    specs: [['Chất liệu', 'Da bò sáp'], ['Bản dây', '4,0 cm'], ['Khóa', 'Khóa kim đồng thau'], ['Đóng gói', 'Hộp giấy kèm túi vải']],
    intro: 'Bản lớn, khóa đồng thau, hợp quần jean và phong cách bụi.',
    bullets: ['Da sáp dày 3,5 mm, cầm chắc tay', 'Khóa đồng thau để lâu lên màu cổ điển', 'Có size 125 cm cho người vòng bụng lớn'],
  },
  {
    name: 'Thắt lưng công sở khóa kim mặt chữ nhật', kind: 'belt', price: 490000, compare: 560000,
    colors: [['Đen', '#1E1A17'], ['Nâu', '#5A3B26'], ['Xanh navy', '#1F2A44']], sizes: BELT_SIZES, soldOut: ['Xanh navy|115 cm', 'Xanh navy|120 cm'],
    specs: [['Chất liệu', 'Da bò nappa'], ['Bản dây', '3,3 cm'], ['Khóa', 'Khóa kim mạ chrome'], ['Đóng gói', 'Hộp quà cứng']],
    intro: 'Mặt khóa chữ nhật gọn gàng, hợp áo sơ mi và quần âu.',
    bullets: ['3 màu dễ phối với vest', 'Da nappa mềm, ôm eo dễ chịu', 'Mép dây sơn kỹ, không xơ'],
  },
]

const WALLETS: Sample[] = [
  {
    name: 'Ví da bò nam dáng ngang – 8 ngăn thẻ', kind: 'wallet', price: 390000, compare: 450000,
    colors: [['Đen', '#1E1A17'], ['Nâu bò', '#6B4426']], sizes: ['Ví ngang', 'Ví đứng'], priceBy: { 'Ví đứng': 420000 },
    specs: [['Chất liệu', 'Da bò thật'], ['Kích thước', '11 × 9,5 cm (ví ngang)'], ['Ngăn', '8 ngăn thẻ, 2 ngăn tiền'], ['Đóng gói', 'Hộp giấy']],
    intro: 'Mẫu ví bán chạy: mỏng, nhiều ngăn, vừa túi quần.',
    bullets: ['Đựng được 8 thẻ và CCCD gắn chip', 'Mỏng 1,5 cm khi đầy, không cộm túi', 'Chọn dáng ngang hoặc dáng đứng'],
    featured: true,
  },
  {
    name: 'Ví mini da trơn – đựng thẻ và tiền gấp', kind: 'wallet', price: 250000,
    colors: [['Đen', '#1E1A17'], ['Nâu nhạt', '#8B6A4E'], ['Xanh rêu', '#3F4A35']], sizes: [],
    specs: [['Chất liệu', 'Da bò thật'], ['Kích thước', '10 × 7,5 cm'], ['Ngăn', '4 ngăn thẻ, 1 ngăn tiền gấp'], ['Đóng gói', 'Túi vải']],
    intro: 'Nhỏ gọn cho người chỉ mang vài thẻ và ít tiền mặt.',
    bullets: ['Bỏ túi áo sơ mi vẫn gọn', '3 màu trẻ trung', 'Hợp làm quà tặng nhỏ'],
    isNew: true,
  },
  {
    name: 'Ví da cá sấu dập vân – dáng đứng', kind: 'wallet', price: 650000, compare: 790000,
    colors: [['Đen', '#1E1A17'], ['Nâu', '#5A3B26']], sizes: ['Ví đứng', 'Có hộp quà'], priceBy: { 'Có hộp quà': 700000 },
    specs: [['Chất liệu', 'Da bò dập vân cá sấu'], ['Kích thước', '9,5 × 12 cm'], ['Ngăn', '10 ngăn thẻ, 2 ngăn tiền, 1 ngăn khóa kéo'], ['Đóng gói', 'Hộp giấy (hoặc hộp quà cứng)']],
    intro: 'Dáng đứng sang trọng, có ngăn khóa kéo đựng tiền xu.',
    bullets: ['Vân cá sấu dập sâu, sang trọng', 'Bản có hộp quà kèm thiệp, thích hợp tặng bố, tặng chồng', 'Ngăn khóa kéo đựng tiền lẻ, giấy tờ'],
    featured: true,
  },
  {
    name: 'Ví dài cầm tay nam – có ngăn điện thoại', kind: 'wallet', price: 590000,
    colors: [['Đen', '#1E1A17'], ['Nâu đậm', '#4A2E1E']], sizes: [], soldOut: ['Nâu đậm|'],
    specs: [['Chất liệu', 'Da bò thật'], ['Kích thước', '19,5 × 10 cm'], ['Ngăn', '12 ngăn thẻ, ngăn điện thoại, ngăn khóa kéo'], ['Đóng gói', 'Hộp quà cứng']],
    intro: 'Ví dài đựng được điện thoại dưới 6,7 inch, tiện khi đi gặp khách.',
    bullets: ['Đựng vừa điện thoại, hộ chiếu', 'Khóa kéo YKK trơn tru', 'Có dây đeo cổ tay tháo rời'],
  },
  {
    name: 'Ví khắc tên theo yêu cầu – da bò sáp', kind: 'wallet', price: 450000,
    colors: [['Nâu bò', '#6B4426'], ['Đen', '#1E1A17']], sizes: ['Ví ngang', 'Ví ngang + khắc tên'], priceBy: { 'Ví ngang + khắc tên': 500000 },
    specs: [['Chất liệu', 'Da bò sáp'], ['Kích thước', '11 × 9,5 cm'], ['Khắc', 'Tối đa 15 ký tự, khắc laser'], ['Đóng gói', 'Hộp quà cứng']],
    intro: 'Khắc tên hoặc lời nhắn bằng laser, làm quà tặng ý nghĩa.',
    bullets: ['Khắc tối đa 15 ký tự, gửi nội dung qua tin nhắn sau khi đặt', 'Da sáp để lâu lên màu đẹp', 'Có thiệp viết tay miễn phí'],
    isNew: true,
  },
  {
    name: 'Ví đựng thẻ chống quét RFID – siêu mỏng', kind: 'wallet', price: 220000,
    colors: [['Đen', '#1E1A17'], ['Nâu', '#5A3B26']], sizes: [],
    specs: [['Chất liệu', 'Da bò thật, lớp lót chống RFID'], ['Kích thước', '10 × 7 cm'], ['Ngăn', '6 ngăn thẻ'], ['Đóng gói', 'Túi vải']],
    intro: 'Lớp lót chặn sóng RFID, tránh bị quét trộm thẻ ngân hàng không chạm.',
    bullets: ['Mỏng 0,8 cm', 'Chặn sóng 13,56 MHz của thẻ không chạm', 'Bỏ vừa túi trước quần jean'],
  },
  {
    name: 'Ví da nam gấp 3 – nhiều ngăn', kind: 'wallet', price: 420000, compare: 480000,
    colors: [['Đen', '#1E1A17'], ['Nâu bò', '#6B4426']], sizes: ['Ví ngang', 'Có hộp quà'], priceBy: { 'Có hộp quà': 470000 },
    soldOut: ['Nâu bò|Có hộp quà'],
    specs: [['Chất liệu', 'Da bò thật'], ['Kích thước', '12 × 9 cm'], ['Ngăn', '9 ngăn thẻ, 2 ngăn tiền, ngăn ảnh'], ['Đóng gói', 'Hộp giấy (hoặc hộp quà cứng)']],
    intro: 'Gấp 3 nhiều ngăn cho người mang nhiều thẻ và giấy tờ.',
    bullets: ['Ngăn ảnh trong suốt', '9 ngăn thẻ xếp so le dễ rút', 'Bản có hộp quà kèm túi giấy'],
  },
]

// ---- illustrations (no real photos yet: simple drawings in the product's color) ----------------

function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16)
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v + amount * 255)))
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`
}

function beltSvg(hex: string, view: number) {
  const strap = `fill="${hex}" stroke="${shade(hex, -0.08)}" stroke-width="3"`
  const stitch = `fill="none" stroke="${shade(hex, 0.25)}" stroke-width="2" stroke-dasharray="10 8"`
  const art =
    view === 0
      ? // rolled belt, seen from above
        `<ellipse cx="600" cy="640" rx="330" ry="250" fill="none" stroke="${hex}" stroke-width="80"/>
         <ellipse cx="600" cy="640" rx="330" ry="250" fill="none" stroke="${shade(hex, 0.25)}" stroke-width="2" stroke-dasharray="10 8"/>
         <ellipse cx="600" cy="640" rx="230" ry="160" fill="none" stroke="${shade(hex, -0.05)}" stroke-width="70"/>
         <rect x="815" y="555" width="130" height="170" rx="18" fill="#c9c6c0" stroke="#8d8a85" stroke-width="6"/>
         <rect x="845" y="590" width="70" height="100" rx="10" fill="#e6e3de"/>`
      : // straight strap close-up with holes
        `<rect x="80" y="520" width="1040" height="160" rx="20" ${strap}/>
         <rect x="100" y="538" width="1000" height="124" rx="14" ${stitch}/>
         ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${720 + i * 70}" cy="600" r="11" fill="${shade(hex, -0.2)}"/>`).join('')}
         <rect x="120" y="470" width="190" height="260" rx="24" fill="none" stroke="#a9a6a0" stroke-width="26"/>
         <rect x="205" y="585" width="120" height="30" rx="8" fill="#b9b6b0"/>`
  return frame(art)
}

function walletSvg(hex: string, view: number) {
  const art =
    view === 0
      ? // closed wallet
        `<rect x="290" y="380" width="620" height="460" rx="40" fill="${hex}" stroke="${shade(hex, -0.08)}" stroke-width="4"/>
         <rect x="320" y="410" width="560" height="400" rx="28" fill="none" stroke="${shade(hex, 0.25)}" stroke-width="2.5" stroke-dasharray="11 9"/>
         <line x1="600" y1="380" x2="600" y2="840" stroke="${shade(hex, -0.12)}" stroke-width="5"/>`
      : // open wallet with card slots
        `<rect x="150" y="400" width="900" height="420" rx="36" fill="${hex}" stroke="${shade(hex, -0.08)}" stroke-width="4"/>
         <line x1="600" y1="400" x2="600" y2="820" stroke="${shade(hex, -0.15)}" stroke-width="6"/>
         ${[0, 1, 2, 3].map((i) => `<rect x="${200}" y="${450 + i * 80}" width="350" height="110" rx="14" fill="${shade(hex, i % 2 ? 0.06 : 0.1)}" stroke="${shade(hex, 0.25)}" stroke-width="2" stroke-dasharray="9 7"/>`).join('')}
         <rect x="650" y="450" width="350" height="320" rx="16" fill="${shade(hex, 0.08)}" stroke="${shade(hex, 0.25)}" stroke-width="2" stroke-dasharray="9 7"/>`
  return frame(art)
}

function frame(art: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200">
    <defs><radialGradient id="bg" cx="50%" cy="40%" r="75%"><stop offset="0%" stop-color="#fbf8f4"/><stop offset="100%" stop-color="#ece3d7"/></radialGradient></defs>
    <rect width="1200" height="1200" fill="url(#bg)"/>
    <ellipse cx="600" cy="960" rx="420" ry="40" fill="#000" fill-opacity="0.06"/>
    ${art}
    <text x="600" y="1120" text-anchor="middle" font-family="Arial" font-size="30" fill="#9a8a78">Ảnh minh họa – thay bằng ảnh thật trong admin</text>
  </svg>`
}

async function upload(name: string, svg: string) {
  const buffer = await sharp(Buffer.from(svg)).jpeg({ quality: 86 }).toBuffer()
  const asset = await client.assets.upload('image', buffer, { filename: `sample-${name}.jpg` })
  return asset._id
}

// ---- documents ---------------------------------------------------------------------------------

let k = 0
const key = () => `s${(k++).toString(36)}`
const ref = (_ref: string) => ({ _type: 'reference', _ref })
const block = (text: string, extra: Record<string, unknown> = {}) => ({
  _type: 'block', _key: key(), style: 'normal', markDefs: [], ...extra,
  children: [{ _type: 'span', _key: key(), text, marks: [] }],
})

async function categoryId(slug: string, name: string, sortOrder: number) {
  const found = await client.fetch<string | null>('*[_type == "category" && slug.current == $slug][0]._id', { slug })
  if (found) return found
  const _id = `sample-cat-${slug}`
  await client.createOrReplace({ _id, _type: 'category', name, slug: { _type: 'slug', current: slug }, description: '', sortOrder, visible: true })
  return _id
}

async function productDoc(p: Sample, sku: string, cat: string, sortOrder: number) {
  const images = []
  const colors = []
  for (const [ci, [color, hex]] of p.colors.entries()) {
    const draw = p.kind === 'belt' ? beltSvg : walletSvg
    const ids = [await upload(`${sku}-${ci}-a`, draw(hex, 0)), await upload(`${sku}-${ci}-b`, draw(hex, 1))]
    images.push(...ids.map((id, n) => ({ _type: 'image', _key: key(), asset: ref(id), alt: `${p.name} – màu ${color}${n ? ' (chi tiết)' : ''}` })))
    colors.push({ _key: key(), name: color, hex: hex.toUpperCase(), imageRef: ids[0] })
  }
  const rows: Variant[] = syncVariants(p.colors.map(([c]) => c), p.sizes, []).map((v) => ({
    ...v,
    ...(p.priceBy?.[v.size] ? { price: p.priceBy[v.size] } : {}),
    available: !p.soldOut?.includes(`${v.color}|${v.size}`),
  }))
  return {
    _id: `sample-${sku.toLowerCase()}`, _type: 'product', name: p.name, slug: { _type: 'slug', current: slugify(p.name) },
    sku, category: ref(cat), price: p.price, compareAtPrice: p.compare ?? null,
    description: [
      block(p.intro),
      block('Điểm nổi bật', { style: 'h3' }),
      ...p.bullets.map((b) => block(b, { listItem: 'bullet', level: 1 })),
      block('Bảo quản: lau bằng khăn khô, tránh ngâm nước và để nơi thoáng mát.'),
    ],
    specs: p.specs.map(([label, value]) => ({ _key: key(), label, value })),
    colors, sizes: p.sizes, images,
    variants: fillVariantSkus(sku, rows).map((v) => ({ _key: key(), ...v })),
    shopeeUrl: 'https://shopee.vn/', tiktokUrl: sortOrder % 2 ? 'https://www.tiktok.com/' : '',
    visible: true, featured: !!p.featured, isNew: !!p.isNew, sortOrder: 10 + sortOrder, seoTitle: '', seoDescription: '',
  }
}

async function remove() {
  const ids = await client.fetch<string[]>('*[_id match "sample-*"]._id')
  const tx = client.transaction()
  for (const id of ids) tx.delete(id)
  await tx.commit()
  const assets = await client.fetch<string[]>('*[_type == "sanity.imageAsset" && originalFilename match "sample-*"]._id')
  for (const id of assets) await client.delete(id).catch(() => {}) // still used by something: leave it
  console.log(`Đã xoá ${ids.length} sản phẩm/danh mục mẫu và ${assets.length} ảnh mẫu.`)
}

async function main() {
  if (process.argv.includes('--xoa')) return remove()
  const belt = await categoryId('that-lung', 'Thắt lưng', 0)
  const wallet = await categoryId('vi-da', 'Ví da', 1)
  // Real belt is SP-TL-01, so samples start at 02.
  const all = [
    ...BELTS.map((p, i) => [p, `SP-TL-${String(i + 2).padStart(2, '0')}`, belt] as const),
    ...WALLETS.map((p, i) => [p, `SP-VD-${String(i + 1).padStart(2, '0')}`, wallet] as const),
  ]
  for (const [i, [p, sku, cat]] of all.entries()) {
    const doc = await productDoc(p, sku, cat, i)
    await client.createOrReplace(doc)
    console.log(`✓ ${sku}  ${p.name}`)
  }
  console.log(`Xong: ${all.length} sản phẩm mẫu.`)
}

main().catch((e) => {
  console.error(e.message ?? e)
  process.exit(1)
})
