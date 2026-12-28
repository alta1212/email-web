#!/bin/sh
# Chạy trên VPS, trong thư mục chứa docker-compose.yml và .env.
# Migration chạy trước; nếu lỗi thì dừng ở đó và bản app cũ vẫn hoạt động.
set -e

if [ ! -f .env ]; then
  echo "Thiếu file $(pwd)/.env (xem deploy/.env.example)"
  exit 1
fi

docker compose up -d --wait db
docker compose run --rm migrate

if ! docker compose up -d --wait app; then
  docker compose logs --tail 50 app
  exit 1
fi
docker compose ps
