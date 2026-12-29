# Coding Standards

## TypeScript

- **Strict mode:** `strict: true` in `tsconfig.json`. No exceptions.
- No `any` types. Use `unknown` with explicit narrowing when the type genuinely cannot be known.
- Prefer explicit return types on all exported functions.
- Use `satisfies` for type-checked object literals where inference would lose the type.
- `type` for aliases and union/intersection types. `interface` for object shapes that may be extended.
- The `@/` alias resolves to the project root (configured in `tsconfig.json` `paths`). Use it for all project imports.

## Linting and formatting

- **ESLint 9** with `eslint-config-next`. Run: `npm run lint`. Must pass with zero errors before committing.
- **Prettier 3** for formatting. Not enforced in CI but expected to be run locally.
- Both tools are configured at the repo root (`eslint.config.mjs`).

## React component model

- **Server components by default.** Use `'use client'` only where browser APIs, event handlers, Zustand or Framer Motion are required.
- **Server actions** declared with `'use server'` at the top of action files. Never trust browser-supplied totals, variant IDs or status values — recompute and validate on the server.
- **Zod** validates every server action input before any database or Auth call.
- Server-only code (all files in `lib/`) must import `server-only` to prevent accidental client bundling.

## State management

- **Zustand** with `skipHydration: true`. State is restored in a `useEffect` layout effect before controls are enabled, using `restoreBag()` to pick the correct storage key.
- Never read Zustand state during SSR. Never write to the store before hydration is confirmed.
- Persist only serializable primitives. Validate persisted data on restore; fall back gracefully on corruption.

## Styling

- **Tailwind 4** utility classes for layout, spacing, color and typography.
- **Local CSS** (`app/style.css`, `components/dashboard.css`, `components/contact.css`) for custom properties, animations, complex selectors and design tokens.
- Color values must come from CSS custom properties defined in `app/style.css`, not hardcoded hex values in components.
- Do not use inline `style` props for design; prefer Tailwind classes or CSS modules.

## SQL and database

- **Parameterized queries only.** Use the tagged template literal: `` sql`SELECT * FROM products WHERE id = ${id}` ``. Never interpolate values with string concatenation.
- **Integer centimes** for all monetary values. Never store or compute with decimal MAD.
- **JSONB** fields: serialize as a plain `JSON.stringify()` string and pass as a string parameter. The `postgres` driver must not double-encode — this is why `prepare: false` is set.
- Keep admin reads in `lib/db.ts` `orders()` separate from public storefront reads in `store()`.
- Never call `store()` from an admin action — use direct queries with the full backend connection.

## File organization

- **Kebab-case** for file names: `city-picker.tsx`, `official-upload.tsx`.
- **PascalCase** for React component names: `CityPicker`, `OfficialUpload`.
- Server utilities: `lib/` directory (server-only).
- Client components: `components/` directory.
- Server actions: `app/` root level (`actions.ts`, `admin-actions.ts`, `account-actions.ts`, `contact-actions.ts`).
- Tests: `tests/` directory. Browser specs: `*.spec.ts`. Database tests: `database.mjs`.
- Migrations: `supabase/migrations/` with ISO-timestamp prefix (`YYYYMMDDHHMMSS_name.sql`).

## Import order convention

1. `server-only` (first line in lib files)
2. Node built-ins
3. Framework imports (`next`, `react`)
4. External packages
5. `@/lib/...` internal server utilities
6. `@/components/...` internal components
7. Relative imports `./`

## Error handling

- Server actions must return a typed result object (e.g. `{ ok: true, data }` or `{ ok: false, error: string }`), never throw to the client.
- Loading, error and empty states must be rendered in the active language.
- Failed server actions must show a specific, localized error message — not a generic "something went wrong".
- Retry states must be available on transient failures (network errors, lock contention).

## Commits

Follow **Conventional Commits** format:

```
feat(scope): short description
fix(scope): short description
docs(scope): short description
chore(scope): short description
test(scope): short description
refactor(scope): short description
```

One logical change per commit. Include `ahmed.md` updates in the same commit as the feature change they document. Never commit secrets, debug logs or demo values intended for production.

## What is never permitted

- Unrequested refactors. Implement only what was asked; recommend alternatives separately if appropriate.
- Invented data: no manufactured prices, reviews, descriptions, certifications or business policies.
- Demo values in production: `demo/fixtures.sql` values must never reach hosted Supabase.
- Force push to any remote branch.
- Skipping the full check sequence (lint → typecheck → build → dbtest → test) before pushing a feature.
- Modifying original product photographs: no crop, resize, recolor, regenerate, retouch or rename without explicit owner instruction.

## Check sequence before every push

```
npm run lint        # zero errors required
npm run typecheck   # zero errors required
npm run build       # must succeed
npm run dbtest      # all tests must pass
npm test            # all Playwright tests must pass
```

Run all five in order. Fix every failure before pushing. Record results in `ahmed.md`.
