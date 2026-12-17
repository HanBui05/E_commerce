import type { Metadata } from 'next'
import { Inter, Inter_Tight } from 'next/font/google'
import Script from 'next/script'
import './globals.css'

const interTight = Inter_Tight({
  variable: '--font-inter-tight',
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
})

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
}

const gaId = process.env.NEXT_PUBLIC_GA_ID

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="vi" data-scroll-behavior="smooth" className={`${interTight.variable} ${inter.variable} antialiased`}>
      <body className="min-h-dvh bg-canvas font-sans text-ink selection:bg-ink selection:text-white">
        {children}
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(gaId)});`}
            </Script>
          </>
        )}
      </body>
    </html>
  )
}
