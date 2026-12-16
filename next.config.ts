import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV !== 'production'
const ga = process.env.NEXT_PUBLIC_GA_ID ? ' https://www.googletagmanager.com https://*.google-analytics.com' : ''
const cdn = process.env.NEXT_PUBLIC_SANITY_CDN_URL ? ` ${process.env.NEXT_PUBLIC_SANITY_CDN_URL}` : ''

// shortcut: 'unsafe-inline' for scripts because Next injects inline bootstrap scripts; switch to nonces via proxy.ts if stricter CSP is required.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}${ga}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://cdn.sanity.io https://www.googletagmanager.com${cdn}`,
  "font-src 'self'",
  `connect-src 'self' https://*.api.sanity.io${ga}${isDev ? ' ws:' : ''}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const nextConfig: NextConfig = {
  output: 'standalone',
  cacheComponents: true,
  partialPrefetching: true,
  images: { loader: 'custom', loaderFile: './src/lib/sanity-loader.ts' },
  turbopack: { rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } } },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      },
    ]
  },
}

export default nextConfig
