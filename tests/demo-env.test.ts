import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { loadEnvConfig } from '@next/env'
import { afterEach, describe, expect, it } from 'vitest'
import { parseEnv } from '@/lib/env'
import { demoEnv } from '../scripts/demo-env'

const saved = { ...process.env }
afterEach(() => {
  process.env = { ...saved }
})

describe('demoEnv', () => {
  // Regression: with a .env.local present, Next expanded `$2b`, `$12`… in the demo hash
  // passed via process env, so `npm run dev:demo` failed with "không phải bcrypt hash".
  it('hash admin còn nguyên sau khi Next nạp file .env', () => {
    const dir = mkdtempSync(join(tmpdir(), 'demo-env-'))
    writeFileSync(join(dir, '.env.local'), 'SANITY_PROJECT_ID=real\nADMIN_PASSWORD_HASH=\\$2b\\$12\\$realhashrealhashrealhashrealhashrealhashrealhashreal\n')
    // Like `next dev`: under NODE_ENV=test Next skips .env.local.
    Object.assign(process.env, demoEnv(3999), { NODE_ENV: 'development' })
    loadEnvConfig(dir, true, { info() {}, error() {} }, true)
    expect(parseEnv(process.env).ADMIN_PASSWORD_HASH).toBe('$2b$12$nEDbdHYN10l8A/f8r1IoHePHMz.bJtV7NHPhkrkrZjDB.aWEdttV2')
  })
})
