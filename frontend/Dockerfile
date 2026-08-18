# ---------- Build stage ----------
FROM node:22-alpine AS build

WORKDIR /app

# Build-time API URL (passed via --build-arg from Cloud Build)
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

# Build-time Razorpay publishable key (passed via --build-arg from Cloud Build)
ARG VITE_RAZORPAY_KEY_ID
ENV VITE_RAZORPAY_KEY_ID=$VITE_RAZORPAY_KEY_ID

# Build-time API key for backend authentication (passed via --build-arg from Cloud Build)
ARG VITE_API_KEY
ENV VITE_API_KEY=$VITE_API_KEY

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---------- Serve stage ----------
# Unprivileged image: nginx master/worker processes run as non-root (uid 101)
# instead of root, which is a Cloud Run / container security best practice.
FROM nginxinc/nginx-unprivileged:1.27-alpine

# SPA-aware nginx config, listens on $PORT (Cloud Run requirement)
COPY --chown=nginx:nginx nginx.conf.template /etc/nginx/templates/default.conf.template

COPY --from=build --chown=nginx:nginx /app/dist /usr/share/nginx/html

ENV PORT=8000
EXPOSE 8000

USER nginx

CMD ["/bin/sh", "-c", "envsubst '$PORT' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"]