FROM node:20-alpine

RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma
RUN npm ci --ignore-scripts

RUN npx prisma generate

COPY tsconfig.json ./
COPY src ./src
RUN npx tsc

RUN npm prune --production

EXPOSE 4000

CMD ["node", "dist/index.js"]
