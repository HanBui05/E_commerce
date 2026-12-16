import 'server-only'
import { z } from 'zod'

const schema = z.object({
  SANITY_PROJECT_ID: z.string().min(1),
  SANITY_DATASET: z.string().min(1),
  SANITY_READ_TOKEN: z.string().min(1),
  SANITY_WRITE_TOKEN: z.string().min(1),
  NEXT_PUBLIC_SANITY_PROJECT_ID: z.string().min(1),
  NEXT_PUBLIC_SANITY_DATASET: z.string().min(1),
  ADMIN_EMAIL: z.email(),
  // .env files need `\$` (Next expands bare `$`); docker --env-file keeps the backslash, so strip it here.
  ADMIN_PASSWORD_HASH: z
    .string()
    .transform((v) => v.replace(/\\\$/g, '$'))
    .pipe(z.string().regex(/^\$2[aby]\$\d{2}\$.{53}$/, 'không phải bcrypt hash; trong .env phải viết \\$ thay cho $ (xem README)')),
  SESSION_SECRET: z.string().min(32, 'SESSION_SECRET phải dài ít nhất 32 ký tự'),
  NEXT_PUBLIC_SITE_URL: z.url(),
  NEXT_PUBLIC_GA_ID: z.string().min(1).optional(),
  // Only for npm run dev:demo (local mock); never set in production.
  SANITY_API_HOST: z.url().optional(),
})

export type Env = z.infer<typeof schema>

export function parseEnv(raw: Record<string, string | undefined>): Env {
  // Empty values in .env files mean "not set".
  const cleaned = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== ''))
  const result = schema.safeParse(cleaned)
  if (!result.success) {
    const fields = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')
    throw new Error(`Thiếu hoặc sai biến môi trường: ${fields}`)
  }
  return result.data
}

let cached: Env | undefined
/** Parsed lazily so importing this module never crashes a build that does not need every variable. */
export function getEnv(): Env {
  return (cached ??= parseEnv(process.env))
}
