import { SettingsForm } from '@/components/admin/SettingsForm'
import { fromSanityImage } from '@/lib/admin-forms'
import { requireAdmin } from '@/lib/auth/require-admin'
import { getAdminSettings } from '@/lib/sanity/admin-queries'

// Admin is per-request (session check), so navigations may block.
export const instant = false

export const metadata = { title: 'Thông tin shop' }

export default async function SettingsPage() {
  await requireAdmin()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- raw Sanity document
  const s = ((await getAdminSettings()) ?? {}) as Record<string, any>
  const str = (k: string) => (typeof s[k] === 'string' ? s[k] : '')
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Thông tin shop</h1>
      <SettingsForm
        initial={{
          shopName: str('shopName'),
          logo: fromSanityImage(s.logo),
          hotline: str('hotline'),
          zaloUrl: str('zaloUrl'),
          facebookUrl: str('facebookUrl'),
          shopeeShopUrl: str('shopeeShopUrl'),
          tiktokShopUrl: str('tiktokShopUrl'),
          address: str('address'),
          email: str('email'),
          sizeGuide: (s.sizeGuide ?? []).map((r: { waist: string; length: string }) => ({ waist: r.waist, length: r.length })),
        }}
      />
    </>
  )
}
