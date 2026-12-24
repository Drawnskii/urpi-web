# Caddy with the admin app's build (admin.urpi.app). Built by urpi-api/deploy/compose.yml, whose Caddyfile
# serves it and proxies the API
FROM node:24-slim AS build
WORKDIR /src
RUN npm install --global pnpm@12.14.0
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# No .env here (.dockerignore): the admin app calls /api on its own host. Its errors' address in Sentry is handed in
ARG VITE_SENTRY_DSN
RUN pnpm build:admin

FROM caddy:2.11
COPY --from=build /src/dist-admin /srv/admin
