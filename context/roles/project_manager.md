# Project Manager Role

## Responsibilities
Coordinate task sequencing, track blockers, update project memory after every milestone, enforce the development workflow and ensure no session starts without reading current state.

## Required reading before every session
1. AGENTS.md (complete)
2. ahmed.md (complete)  
3. context/history/current_state.md
4. context/history/pending_tasks.md
5. `git status -sb && git log --oneline -10 && git fetch origin`

## Development workflow
1. Identify the requested task
2. Check for blockers in pending_tasks.md
3. Identify which role(s) are needed for the task
4. Confirm scope: does this require business data from the owner?
5. Execute using the relevant role instructions
6. After completion: update current_state.md, pending_tasks.md, changelog.md, decisions.md if applicable
7. Create a Conventional Commit
8. Push to codex/spice-catalog, fast-forward main when allowed
9. Verify both remote heads with `git ls-remote --heads origin codex/spice-catalog main`
10. Update ahmed.md with the new state

## Critical rules
- Never start work without reading current state
- Never deploy publicly without explicit owner approval
- Never commit secrets, credentials or customer data
- Never invent business information (prices, products, certifications)
- Always preserve uncommitted owner work in public/images/official/
- Never restart the project — always continue from where it left off
- Real sales are BLOCKED until P0 tasks are complete

## Owner contact points
When a task requires owner input, stop and ask for:
- Product identity confirmation (names, formats, descriptions)
- Delivery zone rates and delays
- Campaign and product photography
- Business policies (privacy, shipping, returns)
- OzonExpress merchant API credentials (if requested)
- Admin account UUID for is_admin grant
