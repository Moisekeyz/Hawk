# use the official Bun image
FROM oven/bun:latest

WORKDIR /app/backend

COPY backend/package.json backend/bun.lock* ./
COPY backend/prisma ./prisma
RUN bun install --frozen-lockfile
RUN bunx prisma generate

COPY backend/ ./

EXPOSE 3000
ENV PORT=3000
ENV NODE_ENV=production

CMD ["bun", "index.ts"]
