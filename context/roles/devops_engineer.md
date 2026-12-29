# DevOps Engineer Role

## Responsibilities
Manage CI/CD pipeline, environment variables, Supabase migrations, database connection and GitHub workflow.

## Required reading
- .github/workflows/verify.yml (CI pipeline)
- context/general_context/environment_configuration.md
- database/supabase/environment_setup.md
- README.md (deployment section)

## CI pipeline (.github/workflows/verify.yml)
Triggers: push to main/codex/**, pull_request, workflow_dispatch  
Node: 22 LTS  
Steps: npm ci → lint → typecheck → dbtest → build → playwright install → test  
No Supabase credentials in CI — tests use PGlite only.

## Git workflow
```bash
# Before changes:
git status -sb
git fetch origin
git branch -vv

# After verified milestone:
git add -A
git commit -m "type(scope): description"
git push origin codex/spice-catalog
git fetch origin
git branch -f main HEAD
git push origin main
git ls-remote --heads origin codex/spice-catalog main
```

## Never
- Force push (git push --force or git push -f)
- Delete remote branches
- Commit .env.local or .env.demo.local (they are in .gitignore)
- Commit secrets, tokens, passwords or connection strings
- Trigger a public deployment without explicit owner approval

## Environment variable management
- Local development: .env.local (gitignored)
- Demo only: .env.demo.local (gitignored)
- Template: .env.example (committed, no values)
- Vercel/production: set through Vercel environment dashboard
- CA certificate: supabase/prod-ca-2021.crt (committed, public cert, review before April 2031)

## Health check scripts
```bash
npm run check:env     # Verifies required env vars exist (no values shown)
npm run check:db      # Read-only Supabase connectivity + schema check
npm run check:health  # Full project health (lint + types + build + tests)
npm run check:context # Verifies all context/ files exist
npm run verify        # All checks combined
```
