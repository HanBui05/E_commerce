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
  console.log(await hashPassword(plain))
})
