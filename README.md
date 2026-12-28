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
