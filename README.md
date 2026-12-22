# Muhammad Sibtain Khan — Portfolio

React + TypeScript + Vite portfolio for Muhammad Sibtain Khan.

## Local development

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

The public site works without provider credentials. Contact delivery, Supabase administration, and Vercel publishing need the environment variables documented in `.env.example` and `docs/DEPLOYMENT.md`.

## Checks

```powershell
npm run format
npm run lint
npm run typecheck
npm test
npm run build
```

## Content rules

All personal content is typed in `src/data/content.ts`. Every record starts with `verified: false`, and the public UI filters those records out. Add owner confirmations to `docs/OWNER_INPUTS.md` before marking records public.

## Project documents

- [`docs/PROJECT_SCOPE.md`](docs/PROJECT_SCOPE.md) — source of truth
- [`docs/PLAN.md`](docs/PLAN.md) — implementation plan and risks
- [`docs/PROGRESS.md`](docs/PROGRESS.md) — milestone log
- [`docs/OWNER_INPUTS.md`](docs/OWNER_INPUTS.md) — facts and decisions needed from the owner
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Vercel, Supabase, and Web3Forms setup
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — recorded technical decisions
