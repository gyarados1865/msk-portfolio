# Progress

## M0 — Complete

- Inspected the initial folder and installed tools.
- Initialized Git on `main` and created the public remote: https://github.com/gyarados1865/msk-portfolio
- Recorded the plan, risks, unclear scope items, and owner inputs in [`PLAN.md`](PLAN.md).
- Commit: `b2f28cd`

## M1 — Complete locally

- Scaffolded React, TypeScript strict mode, Vite, Tailwind CSS, React Router, Vitest, ESLint, Prettier, and Husky.
- Added project docs, GitHub Actions CI, Vercel SPA rewrite, route shell pre-rendering, sitemap, and robots rules.
- Moved the source of truth to [`PROJECT_SCOPE.md`](PROJECT_SCOPE.md).
- Moved the confirmed portrait to `public/images/profile-cutout.png` without altering it.
- Added typed content data with verified-only publishing behavior.
- Checks passed on 2026-12-22:
  - `npm run format`
  - `npm run lint`
  - `npm run typecheck`
  - `npm test` — 5 tests passed
  - `npm run build`

## M2 — Complete locally

- Added dark-first editorial tokens, responsive layout, mobile navigation, focus styles, reduced motion, shared cards, empty states, and 404 handling.
- Added the home, about, projects, experience, certifications, skills, contact, and admin routes.

## M3 — Complete locally with owner content pending

- Added typed profile, skills, projects, experience, and certification models.
- Scope facts are stored as unverified and are hidden from public output until confirmed.

## M4 — Implemented, provider verification pending

- Added project filters, project detail route, certification grouping/search/issuer filter, credential copy button, and Web3Forms validation/honeypot/loading/error/success handling.
- A real contact delivery test still requires a Web3Forms key and recipient configuration.

## M5 — Implemented foundation, provider configuration pending

- Added Supabase client, owner login shell, content visibility controls, migration, and protected Vercel publish endpoint.
- Added the Storage RLS migration and a verified-only content export for Supabase backups.
- Supabase project, owner UUID, storage policies, and deploy hook still need dashboard configuration.

## M6 — Checks complete locally; hosted audit pending

- Automated checks pass locally. Lighthouse and production security tests require a deployed URL.
- Upgraded Vitest to `5.1.2` and jsdom to `31.3.0`; `npm audit` and `npm audit --omit=dev` now report 0 vulnerabilities.

## M7 — Pending external deployment

- Vercel project/domain and production environment variables are not configured from this workspace.
