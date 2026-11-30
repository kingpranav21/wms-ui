# AI usage

## Tools

- **Cursor** (Composer agent) for planning, scaffolding, implementation, debugging, documentation, and deployment assistance.
- No separate paid coding subscription beyond the editor environment used for this submission.

## Tasks assisted

- Interpreting the take-home brief into a concrete stack and schema
- Django/DRF models, JWT auth, permissions, seed command, load/unload services
- React + MUI UI (map, dialogs, dashboard, user admin)
- Playwright suite and evaluation wiring (`evaluation.json`, env mapping)
- README / DESIGN documentation drafts

## Verification (human + agent)

- Migrated SQLite DB and ran `seed_demo` successfully
- Manual API smoke tests: health, login, warehouse, load, unload, auditor 403 on load, dashboard stats
- `npm run build` TypeScript/production build succeeded
- Playwright Chromium: **3 passed** (load/unload, auditor dashboard, technician blocked from user admin)
- Corrected MUI v9 typing issues (`slotProps`, `sx` instead of removed system props) after build failures

## Remaining uncertainty

- Free-tier hosted cold starts and exact Render/Vercel URLs depend on deployment timing
- Partial unique constraint behaviour is verified on SQLite; Postgres uses the same Django migration
- Evaluator-supplied ports/`EVAL_*` values were not available during local development; placeholders and env names match the brief

## Ownership

I am responsible for the submitted system and can explain architecture, permissions, validation, seeding, tests, and deployment choices without relying on AI during follow-up interviews.
