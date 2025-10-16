FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY packages/shared/package*.json ./packages/shared/
COPY apps/participant/package*.json ./apps/participant/

# Install dependencies
RUN npm install

# Copy source files
COPY packages/shared ./packages/shared
COPY apps/participant ./apps/participant

# Build shared package
RUN npm run build --workspace=packages/shared

# Build participant app
RUN npm run build --workspace=apps/participant

# Production stage with nginx
FROM nginx:alpine

# Copy built files
COPY --from=builder /app/apps/participant/dist /usr/share/nginx/html

# Copy nginx config
COPY apps/participant/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
