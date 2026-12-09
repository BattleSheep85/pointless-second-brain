FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html tsconfig.json vite.config.ts ./
COPY src ./src
COPY public ./public
COPY server ./server

RUN npx vite build

FROM node:22-alpine AS runtime
RUN apk add --no-cache curl
WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY server/prodServer.mjs ./server/prodServer.mjs
COPY server/satireData.mjs ./server/satireData.mjs

RUN mkdir -p /app/data && chown -R node:node /app

USER node
ENV PORT=3077
ENV DATA_DIR=/app/data
EXPOSE 3077

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -fsS http://127.0.0.1:3077/api/health || exit 1

CMD ["node", "server/prodServer.mjs"]
