import { Footer } from '@/components/site/Footer'
import { FloatingContact } from '@/components/site/FloatingContact'
import { Header } from '@/components/site/Header'
import { getCategories, getSettings } from '@/lib/sanity/queries'

export default async function SiteLayout({ children }: LayoutProps<'/'>) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()])
  return (
    <>
      <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-3 focus:text-stone">
        Bỏ qua menu
      </a>
      <Header shopName={settings.shopName} categories={categories} />
      <main id="noi-dung">{children}</main>
      <Footer settings={settings} categories={categories} />
      <FloatingContact zaloUrl={settings.zaloUrl} hotline={settings.hotline} />
    </>
  )
}
