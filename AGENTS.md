<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project Git workflow

Preserve existing work. For every completed feature, run relevant checks,
create a separate Conventional Commit and push it to the feature branch on
`origin`. After each tested feature also fast-forward `main` on GitHub when
branch rules allow it, then verify both remote heads. Use a pull request if
the branch is protected. Fetch and reconcile concurrent work carefully.
Never force push, delete remote branches, expose credentials or deploy the
website without explicit owner approval.

## Persistent project memory

Before starting any development task, read the complete ahmed.md file to recover the current project context, previous decisions, user requirements, development progress, and remaining tasks.

Inspect the actual repository state and Git history to verify that the documented information is still accurate.

Follow the original Master Prompt and subsequent user instructions recorded in ahmed.md.

Never restart the project from scratch when an existing implementation is available.

After completing any meaningful change, update ahmed.md with the new project state, implemented features, modified files, test results, decisions, and remaining tasks.

Include the updated ahmed.md in the corresponding Git commit.

These instructions apply to every future Codex session.

### Required workflow for every task

Before development

1. Read AGENTS.md and all of ahmed.md, including the historical requirements.
2. Inspect Git status and history. Fetch the latest changes from origin and
   check for concurrent work before reconciling branches.
3. Inspect the relevant existing code, tests and local Next.js guides.
4. Understand the new request and continue from the current implementation.
   Verify discrepancies against source and tests and correct stale memory.

During development

1. Preserve existing functionality and implement the requested changes.
2. Fix detected errors, run relevant tests and verify actual functionality.
   Keep test data isolated and protect customer information and credentials.

After each meaningful milestone

1. Update ahmed.md immediately. Record completed and pending tasks, changed
   files, technical decisions, verification results and remaining limitations.
2. Include the memory update with the relevant changes in one descriptive
   Conventional Commit per completed feature. Keep both root files tracked.
3. Push to GitHub using the project Git workflow above. Verify synchronization
   against both remote heads and report any pending checks or blockers.
