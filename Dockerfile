# syntax=docker/dockerfile:1

# 1) 安裝依賴
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# 2) 建置 Next.js 專案
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# 3) 部署映像
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
ENV HOST=0.0.0.0

COPY --from=builder /app ./
RUN npm prune --omit=dev

EXPOSE 8080
CMD ["npm", "run", "start"]
