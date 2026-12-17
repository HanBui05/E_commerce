import { FloatingContact } from '@/components/site/FloatingContact'
import { Footer } from '@/components/site/Footer'
import { Header } from '@/components/site/Header'
import { ScrollRestorer } from '@/components/site/ScrollRestorer'
import { getCategories, getSettings } from '@/lib/sanity/queries'

export default async function SiteLayout({ children }: LayoutProps<'/'>) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()])
  return (
    <div className="animate-site-in flex min-h-dvh flex-col bg-canvas text-ink">
      <a
        href="#noi-dung"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Bỏ qua menu
      </a>
      <Header settings={settings} categories={categories} />
      <main id="noi-dung" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} categories={categories} />
      <ScrollRestorer />
      <FloatingContact zaloUrl={settings.zaloUrl} hotline={settings.hotline} />
    </div>
  )
}
