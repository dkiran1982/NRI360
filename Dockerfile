# syntax=docker/dockerfile:1

# ---------- deps ----------
FROM node:22-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# ---------- build ----------
FROM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# NEXT_PUBLIC_* values are baked into the pages at build time, so pass them as build args.
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_CONTACT_EMAIL
ARG NEXT_PUBLIC_CONTACT_PHONE
ARG NEXT_PUBLIC_WHATSAPP_NUMBER
ARG NEXT_PUBLIC_OFFICE
ARG NEXT_PUBLIC_BOOKING_URL
ARG NEXT_PUBLIC_PAY_CONSULTATION
ARG NEXT_PUBLIC_PAY_CAREER
ARG NEXT_PUBLIC_PAY_EB1A
ARG NEXT_PUBLIC_PAY_ADMISSIONS
ARG NEXT_PUBLIC_PAY_PROPERTY
ARG NEXT_PUBLIC_PAY_ADVOCACY
ARG NEXT_PUBLIC_PLAUSIBLE_DOMAIN
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_CONTACT_EMAIL=$NEXT_PUBLIC_CONTACT_EMAIL \
    NEXT_PUBLIC_CONTACT_PHONE=$NEXT_PUBLIC_CONTACT_PHONE \
    NEXT_PUBLIC_WHATSAPP_NUMBER=$NEXT_PUBLIC_WHATSAPP_NUMBER \
    NEXT_PUBLIC_OFFICE=$NEXT_PUBLIC_OFFICE \
    NEXT_PUBLIC_BOOKING_URL=$NEXT_PUBLIC_BOOKING_URL \
    NEXT_PUBLIC_PAY_CONSULTATION=$NEXT_PUBLIC_PAY_CONSULTATION \
    NEXT_PUBLIC_PAY_CAREER=$NEXT_PUBLIC_PAY_CAREER \
    NEXT_PUBLIC_PAY_EB1A=$NEXT_PUBLIC_PAY_EB1A \
    NEXT_PUBLIC_PAY_ADMISSIONS=$NEXT_PUBLIC_PAY_ADMISSIONS \
    NEXT_PUBLIC_PAY_PROPERTY=$NEXT_PUBLIC_PAY_PROPERTY \
    NEXT_PUBLIC_PAY_ADVOCACY=$NEXT_PUBLIC_PAY_ADVOCACY \
    NEXT_PUBLIC_PLAUSIBLE_DOMAIN=$NEXT_PUBLIC_PLAUSIBLE_DOMAIN
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---------- run ----------
FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup -S nodejs -g 1001 && adduser -S nextjs -u 1001 -G nodejs
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nodejs /app/public ./public
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/ >/dev/null || exit 1
CMD ["node", "server.js"]
