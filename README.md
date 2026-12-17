# Web giới thiệu sản phẩm da (catalog + blog)

Website giới thiệu thắt lưng và ví da kèm blog. Nút mua dẫn sang Shopee/TikTok Shop, web không có giỏ hàng.
Có trang `/admin` tự viết cho **một** tài khoản quản trị: sản phẩm, ảnh, danh mục, banner, blog, thông tin shop, trang giới thiệu.

- Next.js (App Router), TypeScript, Tailwind CSS
- Dữ liệu và ảnh: Sanity Content Lake (dataset private, token chỉ nằm ở server)
- Ảnh hiển thị qua CDN của Sanity (`cdn.sanity.io`): tự cắt theo điểm trọng tâm và tự đổi cỡ. Không dùng bộ tối ưu ảnh của Vercel.

## 1. Chạy thử ngay, không cần tài khoản nào

```bash
npm install
npm run dev:demo
```

Lệnh này chạy một Sanity giả trên cổng 3999 (dữ liệu mẫu nằm trong RAM, tắt là mất) và web ở http://localhost:3000.
Đăng nhập admin tại http://localhost:3000/admin bằng `admin@example.com` / `demo-admin-123`.

## 2. Nối Sanity thật

1. Tạo tài khoản và project tại https://www.sanity.io/manage. Dataset `production`, chọn **Private**.
2. Vào project → **API → Tokens**, tạo 2 token:
   - `SANITY_READ_TOKEN`: quyền **Viewer** (web đọc dữ liệu)
   - `SANITY_WRITE_TOKEN`: quyền **Editor** (admin ghi dữ liệu)
3. Sao chép `.env.example` thành `.env.local`, rồi điền Project ID và 2 token. **Không gửi token qua chat/email, không commit `.env.local`.**
4. Tạo mật khẩu admin:
   ```bash
   npm run hash-password
   ```
   Lệnh in ra dòng `ADMIN_PASSWORD_HASH=\$2b\$12\$...`. Dán nguyên dòng đó vào `.env.local`.
   Dấu `\` trước `$` là bắt buộc: Next.js hiểu `$` trong file `.env` là tên biến và làm hỏng hash.
5. Tạo `SESSION_SECRET` (chuỗi ngẫu nhiên ≥ 32 ký tự):
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
6. (Tùy chọn) nạp dữ liệu mẫu vào Sanity thật: `npm run seed`
7. Chạy: `npm run dev`

## 3. Lệnh hay dùng

| Lệnh | Việc |
|------|------|
| `npm run dev:demo` | Chạy với dữ liệu giả, không cần Sanity |
| `npm run dev` | Chạy với Sanity thật (cần `.env.local`) |
| `npm test` | Chạy test (Vitest) |
| `npm run lint` | Kiểm tra code |
| `npm run build` | Build production (cần Sanity truy cập được, vì trang được dựng sẵn lúc build) |

## 4. Demo trên Vercel (gói Hobby, miễn phí)

1. Đẩy code lên GitHub, rồi vào https://vercel.com → **Add New → Project** → chọn repo.
2. **Settings → Environment Variables**: thêm đủ các biến trong `.env.example`.
   - `ADMIN_PASSWORD_HASH`: dán phần sau dấu `=` của dòng mà `npm run hash-password` in ra, **giữ nguyên các dấu `\`**. Code tự bỏ dấu `\`; bản không có `\` có thể bị Next.js làm hỏng.
   - `NEXT_PUBLIC_SITE_URL`: địa chỉ web thật, ví dụ `https://tenmien.vn`.
3. Deploy. Muốn gắn tên miền riêng thì vào **Settings → Domains**.

> Gói Hobby chỉ dành cho mục đích cá nhân, phi thương mại. Dùng để **demo cho khách** thì được. Khi web chạy chính thức cho shop, chuyển sang Vercel Pro hoặc VPS (mục 5).

## 5. Chạy trên VPS (Docker + Caddy + Cloudflare)

Trên VPS (Ubuntu, đã cài Docker), đặt file `.env.production` cạnh mã nguồn. Nội dung giống `.env.local`, đổi `NEXT_PUBLIC_SITE_URL` thành tên miền thật.

```bash
# Build: file env được đưa vào dưới dạng secret, không nằm lại trong image
DOCKER_BUILDKIT=1 docker build --secret id=env,src=.env.production -t catalog .
docker run -d --name catalog --restart unless-stopped --env-file .env.production -p 127.0.0.1:3000:3000 catalog
```

Caddy làm HTTPS và chuyển tiếp vào cổng 3000 (`/etc/caddy/Caddyfile`):

```
tenmien.vn, www.tenmien.vn {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
}
```

Cloudflare: trỏ bản ghi A về IP của VPS, bật proxy (đám mây cam), SSL/TLS chọn **Full (strict)**.

**Backup:** dữ liệu và ảnh nằm trên Sanity, VPS không giữ dữ liệu. Nên sao lưu định kỳ:

```bash
npx sanity dataset export production backup-$(date +%F).tar.gz --project <PROJECT_ID>
```

Cập nhật phiên bản mới: `git pull`, build lại image, rồi `docker rm -f catalog` và chạy lại lệnh `docker run`.

## 6. Bảo mật đã có

- Token Sanity chỉ nằm trong module `server-only`. Sau khi build, có thể kiểm tra bằng `grep -r "SANITY_WRITE_TOKEN" .next/static` (không được ra kết quả).
- Mật khẩu admin lưu dạng bcrypt hash. Sai 5 lần trong 15 phút thì khóa đăng nhập theo IP. Phiên đăng nhập là cookie httpOnly, hết hạn sau 7 ngày.
- Ảnh upload được xóa EXIF/GPS và xoay đúng chiều trên server trước khi gửi lên Sanity.
- Mọi thao tác ghi đều kiểm tra phiên đăng nhập và kiểm tra dữ liệu (zod) trên server.

Danh sách kiểm tra thủ công trước khi giao: `docs/checklist-thu-cong.md` (ghi chú nội bộ, không đưa lên GitHub).
