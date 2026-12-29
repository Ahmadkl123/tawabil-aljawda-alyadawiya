# Development Workflow

## Before starting any task

```bash
# 1. Read project memory
# ahmed.md, context/history/current_state.md, context/history/pending_tasks.md

# 2. Check Git state
git status -sb
git fetch origin
git branch -vv
git log --oneline --decorate -10

# 3. Identify what is uncommitted
# IMPORTANT: preserve public/images/official/ UUID files (owner's work)
```

## Implementing a change

1. Read the relevant role instructions from `context/roles/`
2. Read `node_modules/next/dist/docs/` before writing Next.js code
3. Make changes to source files
4. Never modify existing migration files — only add new ones
5. Test locally: `npm run dev` then verify in browser
6. Add or update relevant tests

## Running checks (all must pass before commit)

```bash
npm run lint       # Must be 0 errors
npm run typecheck  # Must be 0 errors
npm run dbtest     # Must be 8/8
npm run build      # Must succeed
npm test           # Must be 55/55
```

## Committing a verified milestone

```bash
# Stage all changes (excluding gitignored files)
git add -A

# Conventional Commit message
git commit -m "type(scope): description"
# type: feat, fix, docs, chore, test, refactor, perf
# scope: optional — delivery, account, catalog, admin, etc.

# Push to feature branch
git push origin codex/spice-catalog

# Fast-forward main
git fetch origin
git branch -f main HEAD
git push origin main

# Verify both remote heads
git ls-remote --heads origin codex/spice-catalog main
```

## Updating project memory

After every meaningful milestone, update:
- `ahmed.md` — always (central memory)
- `context/history/current_state.md` — always
- `context/history/changelog.md` — always
- `context/history/completed_tasks.md` — when tasks finish
- `context/history/pending_tasks.md` — when tasks change
- `context/history/decisions.md` — when architectural decisions are made
- `context/history/test_results.md` — with actual test counts
- `context/history/sessions/YYYY-MM-DD-task-name.md` — new session report

## Adding a database migration

1. Create `supabase/migrations/YYYYMMDDHHMMSS_name.sql`
2. Wrap in `BEGIN; ... COMMIT;`
3. Include REVOKE + GRANT for jawda_backend
4. Add test to `tests/database.mjs`
5. Run `npm run dbtest` — all 8+ must pass
6. Update `database/supabase/migration_history.md`
7. Apply to hosted Supabase: SQL editor with owner credentials
8. Update `ahmed.md` Database section

## Never

- Force push: `git push --force` or `git push -f`
- Delete remote branches
- Commit `.env.local` or `.env.demo.local`
- Deploy publicly without explicit owner approval
- Invent business data
- Run demo/fixtures.sql on the hosted database
