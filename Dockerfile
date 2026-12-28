# syntax=docker/dockerfile:1

# Kết quả build là JS nên chạy trên kiến trúc của máy build (nhanh, không qua QEMU)
FROM --platform=$BUILDPLATFORM node:24-bookworm-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma/schema.prisma ./prisma/
RUN npm ci
COPY . .
RUN npm run build

# Applies migrations and creates the first admin, then exits.
# Prisma's schema engine is a native binary, so this runs on the target platform.
FROM node:24-bookworm-slim AS migrator
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json prisma.config.ts tsconfig.json ./
COPY prisma/schema.prisma ./prisma/
RUN npm ci && npm cache clean --force
COPY prisma ./prisma
COPY src/server/mime.ts src/server/password.ts ./src/server/
COPY src/lib/media.ts ./src/lib/
USER node
CMD ["sh", "-c", "npx prisma migrate deploy && npx prisma db seed"]

FROM node:24-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
