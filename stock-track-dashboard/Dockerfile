# Production multi-stage build for Vite + React

# Stage 1 - build
FROM node:18-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json* ./
COPY tsconfig.json vite.config.ts ./
COPY index.html ./
COPY src ./src
RUN npm ci --silent
RUN npm run build

# Stage 2 - serve with nginx
FROM nginx:stable-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY ./nginx/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
