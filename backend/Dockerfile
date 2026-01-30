FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
COPY tsconfig.json ./
COPY src ./src

RUN npx prisma generate
RUN npx tsc

RUN npm prune --production

EXPOSE 4000

CMD ["node", "dist/index.js"]
