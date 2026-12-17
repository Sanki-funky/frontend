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

Until login with Keycloak works, every request sends a fixed tenant as the `X-Tenant-ID` header.
The tenant and location come from `.env.development`. To change them on your machine, copy
`.env.example` to `.env.local`.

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
