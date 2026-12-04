# 1. Lightweight Node.js 20 Linux base image
FROM node:20-alpine

# 2. For Prisma engine install OpenSSL
RUN apk add --no-cache openssl

# 3. Set app folder inside container
WORKDIR /app

# 4. Firstly copy the package files(For Docker layer caching)
COPY package*.json ./

# 5. Clean production/build dependencies install 
RUN npm ci

# 6. Prisma schema copy and then Prisma Client generate 
COPY prisma ./prisma/
RUN npx prisma generate

# 7. Baaki saara source code copy karo
COPY . .

# 8. TypeScript ko JavaScript (dist/) mein compile karo
RUN npm run build

# 9. Container port 3000 expose karega
EXPOSE 3000

# 10. Container start hote hi compiled server chalao
CMD ["npm", "start"]