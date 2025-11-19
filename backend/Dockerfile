FROM node:18-bullseye-slim AS builder
WORKDIR /app

# Install build deps
COPY package.json package-lock.json ./
RUN npm ci --production=false

# Copy source and prisma schema
COPY prisma ./prisma
COPY tsconfig.json ./
COPY src ./src
COPY scripts ./scripts

# Generate prisma client and build
RUN npx prisma generate
RUN npm run build

FROM node:18-bullseye-slim AS runner
WORKDIR /app

# Ensure OpenSSL is present for Prisma query engine
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates openssl libssl-dev && rm -rf /var/lib/apt/lists/*

# Production deps
COPY package.json package-lock.json ./
RUN npm ci --production

# Copy built artefacts
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY prisma ./prisma
COPY scripts ./scripts

# Create uploads dir
RUN mkdir -p /app/uploads

ENV NODE_ENV=production
EXPOSE 3010
CMD ["node", "dist/index.js"]
