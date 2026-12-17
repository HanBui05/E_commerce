import { z } from 'zod'
import { isValidMarketplaceUrl, type Marketplace } from './marketplace'

const text = (max: number) => z.string().trim().max(max)
const required = (label: string, max = 200) => z.string().trim().min(1, `${label} không được để trống`).max(max)

const unit = z.number().min(0).max(1)
export const imageInput = z.object({
  assetRef: z.string().min(1),
  alt: text(200),
  caption: text(300).optional(),
  hotspot: z.object({ x: unit, y: unit }).optional(),
})
export type ImageInput = z.infer<typeof imageInput>

// Portable Text blocks are produced by our own converter; only the size is bounded here.
const richText = z.array(z.any()).max(2000)

const money = z.number().int('Giá phải là số nguyên').min(0, 'Giá không được âm')

const marketplaceUrl = (platform: Marketplace, label: string) =>
  z
    .string()
    .trim()
    .refine((v) => v === '' || isValidMarketplaceUrl(v, platform), `Link ${label} không hợp lệ (phải là link https của ${label})`)

export const productInput = z
  .object({
    name: required('Tên sản phẩm'),
    slug: text(200),
    sku: text(50),
    categoryId: z.string().min(1, 'Chọn danh mục'),
    price: money,
    compareAtPrice: money.nullable().optional(),
    description: richText,
    // Suggested spec rows the admin left without a value are not saved.
    specs: z.preprocess(
      (rows) => (Array.isArray(rows) ? rows.filter((r) => String(r?.value ?? '').trim() !== '') : rows),
      z.array(z.object({ label: required('Tên thông số', 80), value: required('Giá trị', 200) })).max(30),
    ),
    colors: z
      .array(
        z.object({
          name: required('Tên màu', 50),
          hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Mã màu phải dạng #RRGGBB'),
          imageRef: z.string().optional(),
        }),
      )
      .max(20),
    sizes: z.array(required('Size', 30)).max(20),
    variants: z.array(z.object({ color: text(50), size: text(30), sku: text(60), price: money.optional(), available: z.boolean() })).max(400).optional(),
    images: z.array(imageInput).max(20),
    shopeeUrl: marketplaceUrl('shopee', 'Shopee'),
    tiktokUrl: marketplaceUrl('tiktok', 'TikTok Shop'),
    visible: z.boolean(),
    featured: z.boolean(),
    isNew: z.boolean(),
    seoTitle: text(70),
    seoDescription: text(160),
  })
  .superRefine((p, ctx) => {
    if (p.visible && p.images.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['images'], message: 'Cần ít nhất 1 ảnh để hiển thị sản phẩm' })
    }
    if (p.compareAtPrice != null && p.compareAtPrice <= p.price) {
      ctx.addIssue({ code: 'custom', path: ['compareAtPrice'], message: 'Giá gạch phải lớn hơn giá bán' })
    }
  })
export type ProductInput = z.infer<typeof productInput>

export const categoryInput = z.object({
  name: required('Tên danh mục', 80),
  slug: text(100),
  description: text(500),
  image: imageInput.optional(),
  visible: z.boolean(),
})
export type CategoryInput = z.infer<typeof categoryInput>

/** Home page banners: just images, shown in this order, rotating on their own. */
export const bannerImagesInput = z.array(imageInput).max(10, 'Tối đa 10 ảnh banner')

export const postInput = z
  .object({
    title: required('Tiêu đề', 150),
    slug: text(200),
    excerpt: text(200),
    coverImage: imageInput.optional(),
    content: richText,
    relatedProductIds: z.array(z.string().min(1)).max(4, 'Tối đa 4 sản phẩm liên quan'),
    publishedAt: z.iso.datetime(),
    visible: z.boolean(),
    seoTitle: text(70),
    seoDescription: text(160),
  })
  .superRefine((p, ctx) => {
    if (p.visible && !p.coverImage) {
      ctx.addIssue({ code: 'custom', path: ['coverImage'], message: 'Cần ảnh bìa để đăng bài' })
    }
  })
export type PostInput = z.infer<typeof postInput>

const optionalUrl = z
  .string()
  .trim()
  .refine((v) => v === '' || /^https:\/\//.test(v), 'Link phải bắt đầu bằng https://')

export const settingsInput = z.object({
  shopName: required('Tên shop', 80),
  logo: imageInput.optional(),
  hotline: text(20),
  zaloUrl: optionalUrl,
  facebookUrl: optionalUrl,
  shopeeShopUrl: marketplaceUrl('shopee', 'Shopee'),
  tiktokShopUrl: marketplaceUrl('tiktok', 'TikTok Shop'),
  address: text(300),
  email: z.union([z.literal(''), z.email('Email không hợp lệ')]),
  sizeGuide: z.array(z.object({ waist: required('Vòng eo', 40), length: required('Chiều dài', 40) })).max(20),
})
export type SettingsInput = z.infer<typeof settingsInput>

export const aboutInput = z.object({
  title: required('Tiêu đề', 150),
  content: richText,
  image: imageInput.optional(),
})
export type AboutInput = z.infer<typeof aboutInput>
