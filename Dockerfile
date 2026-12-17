# Build stage: Bun installs the dependencies and Vite builds the static files
# into dist/. It runs on the build machine's own architecture, because the
# result is plain HTML, JS and CSS that runs anywhere.
# Images come from mirror.gcr.io, Google's copy of Docker Hub, because Docker Hub
# limits anonymous downloads and CI runners hit that limit.
FROM --platform=$BUILDPLATFORM mirror.gcr.io/oven/bun:1.4-alpine AS build

WORKDIR /src

# Dependencies get their own layer, so changing the code doesn't install them again.
COPY package.json bun.lock ./
RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile

COPY . .
# Vite reads .env.production here: the settings are baked into the files.
RUN bun run build

# Runtime stage: nginx serving the files, as an unprivileged user on port 8080.
FROM mirror.gcr.io/nginxinc/nginx-unprivileged:1.31-alpine

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/dist /usr/share/nginx/html

EXPOSE 8080
