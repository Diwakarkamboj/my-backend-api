# ==========================================
# STAGE 1: Builder (Compile TS + Prisma)
# ==========================================
FROM node:24-alpine AS builder

RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma/
RUN npx prisma generate

COPY . .
RUN npm run build

# ==========================================
# STAGE 2: Production Runner (Slim & Secure)
# ==========================================
FROM node:24-alpine AS runner

RUN apk add --no-cache openssl

WORKDIR /app

ENV NODE_ENV=production
# Patch bundled cross-spawn & tar CVEs inside base image's global npm
RUN npm install -g npm@latest && npm cache clean --force

COPY --from=builder --chown=node:node /app/package.json ./
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/prisma ./prisma

USER node

EXPOSE 3000

# Firstly pending DB migrations apply, then API server start 
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/index.js"]