# syntax=docker/dockerfile:1
# Multi-stage build: deps → build → small runner using Next's standalone output.
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# The build prerenders pages from Sanity and inlines NEXT_PUBLIC_* values, so it needs the env file.
# Mounted as a BuildKit secret: Next reads it as .env.production. Standalone output copies that file,
# so delete the copy in the same step; runtime env comes from `docker run --env-file` instead.
RUN --mount=type=secret,id=env,target=/app/.env.production \
    npm run build && rm -f .next/standalone/.env .next/standalone/.env.production

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
USER app
EXPOSE 3000
CMD ["node", "server.js"]
