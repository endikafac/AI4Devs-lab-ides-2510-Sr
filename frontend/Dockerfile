FROM node:18-bullseye-slim AS builder
WORKDIR /app
COPY package.json package-lock.json ./
COPY public ./public
COPY src ./src
COPY tsconfig.json ./
RUN npm ci --production=false
RUN npm run build

FROM nginx:stable-alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
