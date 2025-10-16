FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY packages/shared/package*.json ./packages/shared/
COPY services/server/package*.json ./services/server/

# Install dependencies
RUN npm install

# Copy source files
COPY packages/shared ./packages/shared
COPY services/server ./services/server

# Build shared package
RUN npm run build --workspace=packages/shared

# Build server
RUN npm run build --workspace=services/server

# Production stage
FROM node:18-alpine

WORKDIR /app

# Copy built files and dependencies
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder /app/services/server/dist ./services/server/dist
COPY --from=builder /app/services/server/package*.json ./services/server/

WORKDIR /app/services/server

EXPOSE 3000

CMD ["node", "dist/index.js"]
