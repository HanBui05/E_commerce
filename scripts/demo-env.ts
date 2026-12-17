// Env for `npm run dev:demo`: points the app at the local mock Sanity on `mockPort`.
export function demoEnv(mockPort: number): Record<string, string> {
  return {
    SANITY_PROJECT_ID: 'demo',
    SANITY_DATASET: 'production',
    SANITY_READ_TOKEN: 'demo',
    SANITY_WRITE_TOKEN: 'demo',
    SANITY_API_HOST: `http://localhost:${mockPort}`,
    NEXT_PUBLIC_SANITY_PROJECT_ID: 'demo',
    NEXT_PUBLIC_SANITY_DATASET: 'production',
    NEXT_PUBLIC_SANITY_CDN_URL: `http://localhost:${mockPort}`,
    // Demo login: admin@example.com / demo-admin-123
    ADMIN_EMAIL: 'admin@example.com',
    // Escaped like in .env files: if .env.local also sets this key, Next expands `$` in our value too.
    ADMIN_PASSWORD_HASH: '\\$2b\\$12\\$nEDbdHYN10l8A/f8r1IoHePHMz.bJtV7NHPhkrkrZjDB.aWEdttV2',
    SESSION_SECRET: 'demo-session-secret-not-for-production-use',
    NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
  }
}
