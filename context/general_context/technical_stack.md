# Technical Stack

Exact versions from `package.json` as of commit `68a07de`.

## Core framework

| Package | Version | Role |
|---|---|---|
| `next` | ^16.5.3 | App Router, server actions, metadata API |
| `react` | ^19.3.1 | UI runtime |
| `react-dom` | ^19.3.1 | DOM renderer |
| `typescript` | ^5.9.3 | Language (strict mode) |

## Styling

| Package | Version | Role |
|---|---|---|
| `tailwindcss` | ^4.3.5 | Utility CSS |
| `@tailwindcss/postcss` | ^4.3.5 | PostCSS integration for Tailwind 4 |

Local CSS overrides and custom properties live in `app/style.css` and `components/dashboard.css`, `components/contact.css`.

## Typography (Fontsource, served locally)

| Package | Version | Font |
|---|---|---|
| `@fontsource-variable/dm-sans` | ^5.3.1 | Body text, both languages |
| `@fontsource-variable/playfair-display` | ^5.3.1 | French headings |
| `@fontsource/tajawal` | ^5.3.1 | Arabic text |

## Animation and icons

| Package | Version | Role |
|---|---|---|
| `framer-motion` | ^15.0.3 | Page transitions, scroll animations, drawer |
| `lucide-react` | ^1.94.0 | Icon set |

## State management

| Package | Version | Role |
|---|---|---|
| `zustand` | ^5.1.0 | Cart, favorites, city, coupon, recent products |

Configured with `skipHydration: true`. State is restored in a layout effect before controls are enabled. Keys: `jawda-cart-1` (hosted) and `jawda-demo-cart-1` (demo).

## Forms and validation

| Package | Version | Role |
|---|---|---|
| `react-hook-form` | ^7.94.0 | Form state and submission |
| `@hookform/resolvers` | ^7.0.24 | Zod adapter for react-hook-form |
| `zod` | ^4.6.7 | Schema validation on server actions and forms |

## Database

| Package | Version | Role |
|---|---|---|
| `postgres` | ^4.3.0 | Supabase transaction pooler connection (server-only) |
| `@electric-sql/pglite` | ^0.6.3 | In-process PostgreSQL for demo and tests |
| `@supabase/supabase-js` | ^2.95.3 | Auth and Storage client |
| `@supabase/ssr` | ^0.8.0 | SSR session management via cookies |
| `server-only` | ^0.0.1 | Prevents lib/db.ts from bundling into client |

Pooler configuration: `prepare: false`, `max: 3`, `pipeline: 1`, JSONB serialized as plain string to avoid double-encoding.

## Dev tooling

| Package | Version | Role |
|---|---|---|
| `@playwright/test` | ^1.66.1 | Browser test suite (Chromium) |
| `eslint` | ^9.39.5 | Linting |
| `eslint-config-next` | ^16.5.3 | Next.js ESLint rules |
| `prettier` | ^3.10.3 | Code formatting (not enforced in CI) |
| `@types/node` | ^22.20.8 | Node type definitions |
| `@types/react` | ^19.3.4 | React type definitions |
| `@types/react-dom` | ^19.3.0 | ReactDOM type definitions |

## Build configuration

- **Bundler:** webpack (not Turbopack). Both `next dev` and `next build` use the `--webpack` flag.
- **`outputFileTracingIncludes`:** bundles `supabase/prod-ca-2021.crt` and `public/images/official/*.webp` for server deploys.
- **`serverExternalPackages`:** `["@electric-sql/pglite", "postgres"]` — these are not bundled; they run as native Node modules.
- **`experimental.serverActions.bodySizeLimit`:** `"9mb"` — allows uploading product images via server actions.
- **Security headers** (applied to all routes via `next.config.ts`):
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`

## Node and npm

| Tool | CI version | Local version |
|---|---|---|
| Node | 22 LTS | 20.20.2 (upgrade to 22 recommended) |
| npm | 10+ | 10.8.2 |

Always run `npm ci` in CI and when setting up. Respect `package-lock.json`.

## npm scripts reference

| Script | Command |
|---|---|
| `dev` | `node demo/start.mjs --dev` |
| `dev:supabase` | `next dev --webpack --hostname 127.0.0.1 --port 3002` |
| `demo` | `node demo/start.mjs` |
| `build` | `next build --webpack` |
| `test` | `playwright test` |
| `start` | `next start` |
| `lint` | `eslint .` |
| `typecheck` | `next typegen && tsc --noEmit` |
| `dbtest` | `node --test tests/database.mjs` |
