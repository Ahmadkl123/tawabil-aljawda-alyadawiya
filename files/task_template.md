# Task Template

Use this template when starting a new development session.

---

## Task: [TITLE]

**Date:** YYYY-MM-DD  
**Branch:** codex/spice-catalog  
**Starting commit:** `git rev-parse --short HEAD`

## 1. Pre-task checklist

- [ ] Read AGENTS.md
- [ ] Read complete ahmed.md
- [ ] Read context/history/current_state.md
- [ ] Read context/history/pending_tasks.md
- [ ] Read relevant context/general_context/ docs
- [ ] Read relevant context/roles/ instructions
- [ ] Run: `git status -sb && git fetch origin && git log --oneline -5`
- [ ] Check for uncommitted owner work (public/images/official/)
- [ ] Read node_modules/next/dist/docs/ if writing Next.js code
- [ ] Read relevant source files

## 2. Task description

What the owner wants: [DESCRIPTION]

Requires owner input? [YES/NO — if yes, what?]

## 3. Implementation plan

1. 
2. 
3. 

## 4. Files to modify

- [ ] 
- [ ] 

## 5. Testing plan

- [ ] npm run lint
- [ ] npm run typecheck
- [ ] npm run dbtest (expected: 8/8)
- [ ] npm run build
- [ ] npm test (expected: 55/55)
- [ ] Manual verification: 

## 6. Post-task checklist

- [ ] All tests pass
- [ ] ahmed.md updated
- [ ] context/history/current_state.md updated
- [ ] context/history/changelog.md entry added
- [ ] Session report created: context/history/sessions/YYYY-MM-DD-[task-name].md
- [ ] Conventional Commit created
- [ ] Pushed to codex/spice-catalog
- [ ] main fast-forwarded
- [ ] Remote heads verified
