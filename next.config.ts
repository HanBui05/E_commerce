import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Images are resized by cdn.sanity.io, not by the host (keeps us off Vercel's image quota and portable to a VPS).
    loader: 'custom',
    loaderFile: './src/lib/sanity-loader.ts',
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
