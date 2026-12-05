# ==========================================
# STAGE 1: Builder (Compile TS + Prisma)
# ==========================================
FROM node:20-alpine AS builder

RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma/
RUN npx prisma generate

COPY . .
RUN npm run build

# Dev dependencies (typescript, tsx, @types/*, prisma CLI) hatao
RUN npm prune --omit=dev

# ==========================================
# STAGE 2: Production Runner (Slim & Secure)
# ==========================================
FROM node:20-alpine AS runner

# Prisma runtime engine ke liye OpenSSL zaroori hai
RUN apk add --no-cache openssl

WORKDIR /app

ENV NODE_ENV=production

# Builder stage se sirf zaroori runtime files copy karo
COPY --from=builder --chown=node:node /app/package.json ./
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/prisma ./prisma

# Security: Root ke bajaye non-root 'node' user se run karo
USER node

EXPOSE 3000

CMD ["node", "dist/index.js"]