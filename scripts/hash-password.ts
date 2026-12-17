// Usage: npm run hash-password   (type the password, press Enter)
// Reads from stdin so the password never lands in shell history.
import { createInterface } from 'node:readline'
import { hashPassword } from '../src/lib/auth/password'

const rl = createInterface({ input: process.stdin, output: process.stderr })
rl.question('Nhập mật khẩu admin: ', async (plain) => {
  rl.close()
  if (plain.length < 10) {
    console.error('Mật khẩu nên dài ít nhất 10 ký tự.')
    process.exit(1)
  }
  const hash = await hashPassword(plain)
  // Next expands bare `$` (in .env files, and in process env when a .env file sets the same key);
  // the escaped form survives everywhere and src/lib/env.ts strips the backslashes.
  console.log('\nDán dòng này vào .env.local / .env.production. Trên Vercel dán phần sau dấu = (giữ nguyên dấu \\):')
  console.log(`ADMIN_PASSWORD_HASH=${hash.replace(/\$/g, '\\$')}`)
})
