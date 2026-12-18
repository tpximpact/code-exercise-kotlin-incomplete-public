FROM node:20-alpine
WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY app.js server.js ./
COPY src ./src
COPY views ./views
COPY public ./public

ENV PORT=3000
ENV API_BASE_URL=http://api:8080

USER node
EXPOSE 3000
CMD ["node", "server.js"]
