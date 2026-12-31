# Trạm Thư

Ứng dụng Next.js (FE + BE) nhận email qua webhook, lưu vào Postgres và đọc trên web.

## Chạy bằng Docker

```bash
cp .env.example .env   # điền các giá trị còn trống
docker compose up -d --build
```

Thứ tự khởi động: `db` (Postgres), `migrate` (tạo bảng và admin đầu tiên), rồi `app`.

## Phát triển ở máy local

```bash
npm run db:up
npm install
npm run db:deploy && npm run db:seed
npm run dev
```

`DATABASE_URL` trong `.env` phải khớp với `POSTGRES_*`. Đổi schema thì chạy `npm run db:migrate`.
Kiểm tra code bằng `npm run typecheck` và `npm run lint`.

## Cấu trúc

| Thư mục | Vai trò |
|---|---|
| `src/app` | Trang và API route |
| `src/components` | Component theo tính năng, dùng chung ở `ui/` |
| `src/server/services` | Nơi duy nhất truy vấn dữ liệu nghiệp vụ (Prisma) |
| `src/server/actions` | Server action: kiểm tra quyền và dữ liệu vào, rồi gọi service |
| `prisma` | Schema, migration, seed |

## Webhook

`POST /api/v1/hook-mail` nhận email MIME thô kèm các header `X-Email-Timestamp`, `X-Email-Id`,
`X-Email-From`, `X-Email-To` và `X-Email-Signature`.

## Nối Cloudflare

Đặt `TOKEN_ENCRYPTION_KEY`, rồi thêm API token ở trang Domain. Mỗi router tạo một Email Routing rule trỏ về
Worker `EMAIL_WORKER_NAME`; Worker gọi webhook và app quyết định lưu hay bỏ thư. App không ghi đè rule
do bạn tự tạo trỏ đi nơi khác.

## Lưu tệp đính kèm trên Cloudflare R2

1. Trong dashboard Cloudflare, mở **R2** và tạo một bucket riêng, không bật truy cập công khai.
2. Ở **API Tokens → Manage**, tạo token quyền **Object Read & Write**, chỉ cho bucket đó.
3. Đặt `R2_ENDPOINT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` rồi khởi động lại app.

Tệp được đẩy lên ở nền sau khi nhận thư và thử lại mỗi 5 phút nếu lỗi. Tệp của thư cũ cũng được chuyển lên.
Khi mọi tệp của một thư đã lên đủ, bản gốc của thư bị xóa khỏi database (vẫn giữ nội dung và header),
nên backup phải gồm cả database lẫn bucket.

## Gửi thư qua Resend

1. Tạo API key quyền **Full access** ở resend.com/api-keys, lưu ở trang **Email gửi đi** (key được mã hóa bằng `TOKEN_ENCRYPTION_KEY`).
2. Thêm domain vào Resend, bấm **Thêm tự động vào Cloudflare** (hoặc tự thêm các bản ghi DNS được liệt kê) rồi bấm **Xác minh**.
3. Thêm các email dùng để gửi. Chỉ thêm được khi domain đã xác minh trên Resend.
4. Cấp email cho từng user ở trang **Người dùng**. Admin dùng được mọi email trong danh sách.

## Tạo user và quên mật khẩu

Khi admin tạo user, app gửi cho họ email chứa link tự tạo mật khẩu, dùng được một lần trong 3 ngày.

Link **Quên mật khẩu?** ở trang đăng nhập gửi email chứa link đổi mật khẩu, dùng được một lần trong 30 phút.
Cả hai cần đặt `APP_URL`, đã lưu key Resend và có ít nhất một email gửi đi; thư được gửi từ email được thêm sớm nhất.

## Deploy lên VPS

Push lên `main` là tự deploy (`.github/workflows/deploy-vps.yml`): kiểm tra code, build image đẩy lên GHCR,
SSH vào VPS, chạy migration rồi thay app. Migration lỗi thì bản cũ vẫn chạy.

Chuẩn bị một lần:

1. VPS cài Docker và Docker Compose, user SSH chạy được `docker` không cần `sudo`.
2. Tạo `~/apps/mail-post/.env` trên VPS theo mẫu `deploy/.env.example`.
3. Trên GitHub, vào Settings > Secrets and variables > Actions, thêm `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`.
4. VPS Intel/AMD thì đổi `PLATFORM` trong workflow thành `linux/amd64`.
5. VPS có sẵn Traefik dùng network `proxy` và entrypoint `web`. Trỏ DNS của `api-email.nuoitanh.com` về VPS;
   bên ngoài phải là HTTPS (ví dụ qua Cloudflare), nếu không sẽ không đăng nhập được.
