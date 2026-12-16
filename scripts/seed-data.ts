// Sample documents shared by scripts/seed.ts (uploads to Sanity) and scripts/dev-demo.ts (local mock).
export type UploadImage = (label: string, tone: string, width: number, height: number) => Promise<string>

export function placeholderSvg(label: string, tone: string, width: number, height: number) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="${tone}"/>
    <text x="50%" y="50%" text-anchor="middle" font-family="Arial" font-size="${Math.round(width / 18)}" fill="#ffffff" fill-opacity="0.75">Ảnh mẫu</text>
    <text x="50%" y="56%" text-anchor="middle" font-family="Arial" font-size="${Math.round(width / 32)}" fill="#ffffff" fill-opacity="0.6">${label}</text>
  </svg>`
}

export async function buildDocs(upload: UploadImage): Promise<Record<string, unknown>[]> {
  let keyCounter = 0
  const key = () => `k${(keyCounter++).toString(36)}`
  const slug = (current: string) => ({ _type: 'slug', current })
  const ref = (_ref: string) => ({ _type: 'reference', _ref })
  const block = (text: string, style = 'normal') => ({
    _type: 'block',
    _key: key(),
    style,
    markDefs: [],
    children: [{ _type: 'span', _key: key(), text, marks: [] }],
  })

  const image = async (label: string, tone: string, alt: string, w?: number, h?: number) => ({
    _type: 'image',
    _key: key(),
    asset: ref(await upload(label, tone, w ?? 1600, h ?? 2000)),
    alt,
    hotspot: { x: 0.5, y: 0.5 },
  })

  const categories = [
    { _id: 'cat-that-lung', name: 'Thắt lưng', slug: 'that-lung', tone: '#3B2A20' },
    { _id: 'cat-vi-da', name: 'Ví da', slug: 'vi-da', tone: '#6B4426' },
    { _id: 'cat-combo', name: 'Combo quà tặng', slug: 'combo-qua-tang', tone: '#4A3A2E' },
  ]

  const products = [
    { id: 'tl004', name: 'Thắt lưng da bò khóa kim – bản 3.0 cm', cat: 'cat-that-lung', price: 890000, compare: 1090000, featured: true, isNew: false },
    { id: 'tl011', name: 'Thắt lưng khóa tự động – mặt thép không gỉ', cat: 'cat-that-lung', price: 1190000, compare: null, featured: false, isNew: true },
    { id: 'tl017', name: 'Thắt lưng Classic vân sần – bản 3.4 cm', cat: 'cat-that-lung', price: 1290000, compare: 1490000, featured: true, isNew: false },
    { id: 'tl023', name: 'Thắt lưng da dập vân cá sấu – khóa tự động', cat: 'cat-that-lung', price: 1390000, compare: null, featured: true, isNew: false },
    { id: 'vd002', name: 'Ví da bò dáng ngang – 8 ngăn thẻ', cat: 'cat-vi-da', price: 690000, compare: null, featured: false, isNew: true },
    { id: 'vd005', name: 'Ví da đứng mini – da trơn', cat: 'cat-vi-da', price: 590000, compare: null, featured: false, isNew: true },
    { id: 'cb001', name: 'Combo thắt lưng + ví – hộp quà', cat: 'cat-combo', price: 1680000, compare: 1980000, featured: true, isNew: false },
    { id: 'cb002', name: 'Combo quà tặng – thắt lưng, ví và móc khóa', cat: 'cat-combo', price: 1980000, compare: 2180000, featured: false, isNew: true },
  ]
  const tones = ['#2B2622', '#5A3B26', '#7A5A3E', '#3D3731']

  const docs: Record<string, unknown>[] = []

  for (const [i, c] of categories.entries()) {
    docs.push({
      _id: c._id, _type: 'category', name: c.name, slug: slug(c.slug), description: '', sortOrder: i, visible: true,
      image: await image(c.name, c.tone, c.name),
    })
  }

  for (const [i, p] of products.entries()) {
    const isBelt = p.cat === 'cat-that-lung'
    const imgs = []
    for (let n = 0; n < 4; n++) imgs.push(await image(`${p.id.toUpperCase()} · ${n + 1}`, tones[(i + n) % tones.length], `${p.name} – ảnh ${n + 1}`))
    docs.push({
      _id: `product-${p.id}`, _type: 'product', name: p.name, slug: slug(p.id === 'tl004' ? 'that-lung-da-bo-khoa-kim-ban-3-0-cm' : p.id),
      sku: p.id.toUpperCase(), category: ref(p.cat), price: p.price, compareAtPrice: p.compare,
      description: [block('[Mô tả sản phẩm do admin nhập: thiết kế, chất liệu, dịp sử dụng.]')],
      specs: isBelt
        ? [{ _key: key(), label: 'Bản dây', value: '3.0 cm' }, { _key: key(), label: 'Chất liệu', value: '[loại da]' }, { _key: key(), label: 'Đóng gói', value: 'Hộp quà' }]
        : [{ _key: key(), label: 'Chất liệu', value: '[loại da]' }, { _key: key(), label: 'Đóng gói', value: 'Hộp quà' }],
      colors: [{ _key: key(), name: 'Đen', hex: '#1E1A17' }, { _key: key(), name: 'Nâu', hex: '#6B4426' }],
      sizes: isBelt ? ['105 cm', '110 cm', '115 cm', '120 cm'] : [],
      images: imgs,
      shopeeUrl: i % 3 === 2 ? '' : 'https://shopee.vn/',
      tiktokUrl: i % 2 === 1 ? '' : 'https://www.tiktok.com/',
      visible: true, featured: p.featured, isNew: p.isNew, sortOrder: i,
      seoTitle: '', seoDescription: '',
    })
  }

  // A hidden draft without images: must never appear on the public site.
  docs.push({
    _id: 'product-nhap', _type: 'product', name: 'Sản phẩm nháp (đang ẩn)', slug: slug('san-pham-nhap'), sku: 'NHAP',
    category: ref('cat-that-lung'), price: 500000, compareAtPrice: null, description: [], specs: [], colors: [], sizes: [], images: [],
    shopeeUrl: '', tiktokUrl: '', visible: false, featured: true, isNew: true, sortOrder: 99, seoTitle: '', seoDescription: '',
  })

  for (let i = 0; i < 2; i++) {
    docs.push({
      _id: `banner-${i + 1}`, _type: 'banner', alt: `Banner ${i + 1}`, link: '/san-pham', visible: true, sortOrder: i,
      imageDesktop: await image(`Banner ${i + 1}`, tones[i], `Banner ${i + 1}`, 1920, 800),
      imageMobile: await image(`Banner ${i + 1} mobile`, tones[i], `Banner ${i + 1}`, 900, 1200),
    })
  }

  const posts = [
    { id: 'phan-biet-da-that', title: 'Cách phân biệt da thật và da giả', related: ['product-tl004', 'product-vd002', 'product-nhap'] },
    { id: 'chon-size-that-lung', title: 'Chọn size thắt lưng đúng ngay lần đầu', related: ['product-tl004', 'product-tl017'] },
    { id: 'bao-quan-do-da', title: 'Bảo quản đồ da để dùng nhiều năm', related: [] },
  ]
  for (const [i, p] of posts.entries()) {
    docs.push({
      _id: `post-${p.id}`, _type: 'post', title: p.title, slug: slug(p.id),
      excerpt: '[Tóm tắt bài viết mẫu]', coverImage: await image(p.title, tones[i], p.title, 1600, 1000),
      content: [block('Tiêu đề phụ', 'h2'), block('[Nội dung bài viết mẫu.]'), block('[Đoạn thứ hai.]')],
      relatedProducts: p.related.map((r) => ({ ...ref(r), _key: key() })),
      publishedAt: new Date(Date.UTC(2026, 11, 10 - i * 3)).toISOString(),
      visible: true, seoTitle: '', seoDescription: '',
    })
  }

  docs.push({
    _id: 'siteSettings', _type: 'siteSettings', shopName: '[Tên shop]', hotline: '[SỐ HOTLINE]',
    zaloUrl: '', facebookUrl: '', shopeeShopUrl: 'https://shopee.vn/', tiktokShopUrl: 'https://www.tiktok.com/',
    address: '[Địa chỉ]', email: '',
    sizeGuide: [
      { _key: key(), waist: '70–80 cm', length: '105 cm' },
      { _key: key(), waist: '80–90 cm', length: '110 cm' },
      { _key: key(), waist: '90–100 cm', length: '115 cm' },
      { _key: key(), waist: '100–110 cm', length: '120 cm' },
    ],
  })
  docs.push({
    _id: 'aboutPage', _type: 'aboutPage', title: 'Về chúng tôi',
    content: [block('[Câu chuyện thương hiệu do khách hàng cung cấp.]')],
  })

  return docs
}
