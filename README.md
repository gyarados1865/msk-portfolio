# Muhammad Sibtain Khan — Portfolio

React + TypeScript + Vite portfolio for Muhammad Sibtain Khan.

Live site: https://msk-portfolio-delta.vercel.app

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

Profile and skills are typed in `src/data/content.ts`. Projects, certifications and experience are managed at `/admin` and loaded from Supabase when the site builds. Records stay hidden until they are confirmed and published. Items still needed are listed in `docs/OWNER_INPUTS.md`.

## Project documents

- [`docs/PROJECT_SCOPE.md`](docs/PROJECT_SCOPE.md) — source of truth
- [`docs/PLAN.md`](docs/PLAN.md) — implementation plan and risks
- [`docs/PROGRESS.md`](docs/PROGRESS.md) — milestone log
- [`docs/OWNER_INPUTS.md`](docs/OWNER_INPUTS.md) — facts and decisions needed from the owner
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — Vercel, Supabase, and Web3Forms setup
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — recorded technical decisions
