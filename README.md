# frontend

Šank's web app, built with React, Vite, TypeScript, Tailwind CSS and [shadcn/ui](https://ui.shadcn.com) components.

## Running

You need [Bun](https://bun.sh) 1.3+.

```bash
bun install
bun run dev       # against the services, see below
bun run dev:demo  # with built-in sample data, no services needed
```

Then open http://localhost:5173.

For real data, start catalog-service, sales-service and inventory-service as their READMEs describe.

### How it reaches the services

In development, Vite forwards `/api/<service>/...` to each service on its default port, since the
services don't send CORS headers:

| Path             | Service           | Port |
| ---------------- | ----------------- | ---- |
| `/api/catalog`   | catalog-service   | 8080 |
| `/api/tenant`    | tenant-service    | 8081 |
| `/api/sales`     | sales-service     | 8082 |
| `/api/inventory` | inventory-service | 8083 |

In the cluster, the gateway (Kong) does the same job: it serves the app at `/` and sends
`/api/<service>/...` to the service, without the prefix. So the code calls the same paths everywhere.

Until login with Keycloak works, every request sends a fixed tenant as the `X-Tenant-ID` header.
The tenant and location come from `.env.development`, and from `.env.production` for the image. To
change them on your machine, copy `.env.example` to `.env.local`.

## Structure

```text
src/
  api/                   one file per service, demo data, and shared TanStack Query definitions
  components/ui/         shadcn components, as generated (`bunx shadcn add <name>`)
  components/layout/     the sidebar and page header
  components/feedback/   loading, error and empty states
  config/env.ts          settings from .env files
  features/<feature>/    a page with its own components, hooks and logic
  hooks/, lib/           shared hooks and helpers (formatting, cn)
```

- **Server data goes through TanStack Query.** Query definitions live in `src/api/queries.ts`, so a page reuses them instead of calling `fetch` itself.
- **Pages stay thin.** A feature's hook (such as `useDashboard`) loads and derives the data; components only render what they're given.
- **Calculations are plain functions** in `features/<feature>/lib`, with unit tests next to them.
- **Don't edit `components/ui` by hand.** Restyle through the theme variables in `src/index.css`, or wrap a component.

## Commands

```bash
bun run dev          # development server, against the local services
bun run dev:demo     # development server with sample data
bun run build        # type-check and build into dist/
bun run check        # typecheck, lint, format check and tests: run before a PR
bun run test         # unit tests (Vitest); plain `bun test` runs Bun's own runner instead
bun run format       # format with Prettier, sorting Tailwind classes
```

## Docker

The image builds the app with Bun and serves `dist/` with nginx, as an unprivileged user on port
8080 ([nginx/default.conf](nginx/default.conf)). Vite reads `.env.production` during the build, so
those settings are baked into the image.

```bash
docker build -t frontend .
docker run --rm -p 8080:8080 frontend   # http://localhost:8080; API calls need the gateway
```

## Kubernetes

The Helm chart is in [helm/](helm/). Its defaults suit a local kind cluster; dev and prod values are in
`platform/deploy/environments/<env>/frontend.yaml`. The Service is called `frontend`, and the
gateway routes `/` to it.

```bash
docker build -t frontend:dev .
kind load docker-image frontend:dev --name sank
helm upgrade --install frontend helm -n dev --create-namespace --wait
helm test frontend -n dev --logs
```

## CI/CD

[.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml) runs on every pull request, on every push
to `main` (a merged PR) and when started by hand. The whole plan is in `platform/docs/deployment.md`.

- **test:** `bun run check` (typecheck, lint, format check, unit tests) and `bun run build`. It also
  lints and renders the Helm chart with its defaults and with the dev and prod values from the
  platform repo.
- **build:** builds the Docker image. On a PR the image is thrown away. On `main` it's pushed to
  Artifact Registry as `frontend:<commit SHA>`.
- **deploy-dev** (only on `main`): installs that image into namespace `dev` on GKE with
  `helm upgrade --install`, then runs `helm test`.
- **deploy-prod** (only when started by hand): **Actions → this workflow → Run workflow** on `main`.
  It deploys an image that's already in the registry to namespace `prod`. Leave `image_tag` empty to
  deploy the current commit, or give an older full commit SHA to roll back. The job waits until the
  other teammate approves it in the `prod` environment.

Dependabot ([.github/dependabot.yml](.github/dependabot.yml)) opens weekly PRs that update the
actions, packages and Docker base images.
