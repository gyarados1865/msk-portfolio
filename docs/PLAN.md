# Portfolio Website Plan

Status: Deployed to production; owner inputs, GitHub connection and contact delivery remain. See `docs/PROGRESS.md`.
Owner: Muhammad Sibtain Khan
Source of truth: `docs/PROJECT_SCOPE.md`

## Inspection snapshot

- The project now has a local Git repository on `main` and a public GitHub remote.
- The app scaffold, lockfile, and build configuration are present.
- Installed tools detected: Node.js `v24.15.0`, npm `11.0.0`, Git `2.55.0.windows.3`, and a `pnpm` fallback executable. Yarn was not found.
- The owner confirmed the portrait; it is stored at `public/images/profile-cutout.png` with no root copy.
- No system-wide packages were installed. All dependencies are project-local.

## Delivery plan

### M0 — Inspection and approval

- Record the repository and environment state.
- Capture risks, unclear decisions, and owner inputs in this plan.
- M0 was approved implicitly by the owner’s instruction to complete all milestones.

### M1 — App foundation and project controls

- Initialized the Git repository and public remote; moved `PROJECT_SCOPE.md` to `docs/PROJECT_SCOPE.md` with no root copy; added the project docs.
- Scaffold React + TypeScript (strict) + Vite + Tailwind CSS + React Router.
- Add typed data foundations, content rules, formatting/linting, tests, Husky hooks, CI, and the SPA Vercel rewrite.
- Move the confirmed portrait to `public/images/profile-cutout.png`, preserving transparency and optimizing it without altering the face.
- Ran and recorded the project checks in `docs/PROGRESS.md`.

### M2 — Visual system and shared layout

- Implement the approved dark-first editorial design tokens, typography, accent treatment, responsive shell, navigation, footer, focus states, and reduced-motion behavior.
- Add shared UI components and the 404 page.
- Check the 360 px layout through desktop for overflow and keyboard access.

### M3 — Content model and public pages

- Add typed profile and skills data under `src/data/`.
- Add the single content module for projects, certifications, and experience, initially hiding unverified and empty content.
- Build all public routes and route metadata, using only owner-provided facts.
- Add the home page hero using the confirmed portrait and verified profile content.

### M4 — Interaction and contact

- Add project filters and detail pages, certification grouping/search/filtering, certificate previews, credential URL rules, and copy confirmation.
- Integrate Web3Forms only after checking current free limits and receiving the access key through the appropriate environment variable/dashboard path.
- Add validation, honeypot, loading state, and real success/error states; verify with a real test message.

### M5 — Supabase admin and publishing

- Add Supabase schema, migrations, content export, Auth, Postgres, Storage, and Row Level Security restricted to the owner's user ID.
- Build the `/admin` login/editor, owner-only writes, uploads, hiding/deleting, and the accessible footer lock icon.
- Add the protected Vercel server function that verifies the owner's session and triggers a deploy hook.
- Keep service-role secrets server-side and configure secrets only in the relevant dashboard/environment variables.

### M6 — Quality, accessibility, SEO, and performance

- Complete navigation, filter, certification, copy-button, form, security, and responsive tests.
- Add title/description/Open Graph/canonical metadata, favicon, sitemap, robots rules, lazy loading, and pre-rendering for public routes.
- Run lint, typecheck, tests, build, Lighthouse, and accessibility checks; fix failures and record results.

### M7 — Deployment and handover

- Configure Vercel preview/production deployment and environment variables.
- Verify the deployed site on phone and desktop, including all links and the contact form.
- Record the live URL, commit hashes, checks, deployment details, and remaining owner inputs.

## Risks and mitigations

| Risk                                                                                           | Impact                                                           | Mitigation / decision needed                                                                              |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| The folder is not currently a Git repository and has no remote.                                | Branching, commits, pushes, CI, and PR workflow cannot start.    | Owner should provide or approve the GitHub repository and remote setup before M1 work that depends on it. |
| The portrait was initially saved with a doubled Windows extension.                             | Build scripts could fail to find the intended asset.             | Corrected to the confirmed exact filename `profile-cutout.png`.                                           |
| Most profile, project, experience, and certification facts are unverified.                     | Invented or inaccurate public content would violate the scope.   | Put unknowns in `docs/OWNER_INPUTS.md`; hide unverified entries in production until confirmed.            |
| Supabase, Vercel, and Web3Forms access/configuration is not available yet.                     | Admin, publishing, and contact delivery cannot be proven.        | Configure through provider dashboards and environment variables at M4/M5/M7; do not send secrets in chat. |
| Pre-rendering, server functions, and Supabase free-tier behavior may constrain implementation. | Deployment or backup behavior may differ from local development. | Validate the chosen Vite/Vercel approach during M1 and test the deployed behavior before calling it done. |
| Lighthouse targets may conflict with visual effects or large imagery.                          | Performance or accessibility scores could fall below 90.         | Optimize the confirmed portrait, lazy-load media, respect reduced motion, and measure during M6.          |
| No design screenshots are present in `docs/references/design/`.                                | Visual decisions may be underspecified.                          | Owner can add screenshots or approve a direction based on the written design constraints before M2.       |

## Scope questions to resolve

- The portrait is confirmed as `profile-cutout.png`; the doubled extension has been corrected.
- Should the initial education status be “7th semester,” and what graduation date should be shown?
- What exact headline, short intro, bio, goals, interests, current learning, and location wording should be public?
- Which skills are approved, and should TypeScript, Python, SQL, PL/SQL, or MongoDB be included? Which skill levels, if any, are approved?
- Which projects are public now, including exact names, spelling (`Feasto`/`FiestO`), status, role, features, technologies, screenshots, GitHub links, and live links?
- How much of Educore is implemented, and is the Student Management API deployment live?
- What were the DecodeLabs role, dates, location, responsibilities, and work?
- Which certificates are public, with issuer, dates, images/badges, IDs, codes, skills, and verification URLs?
- What are the public GitHub, LinkedIn, Gmail/public email, and WhatsApp details?
- Is a public CV available, and which information should be removed before publishing?
- What accent colour and any design-reference screenshots should be used? Is a custom domain planned?
- Which GitHub repository should be used, and should its visibility remain as-is?
- Which Vercel project/team and Supabase project should be connected? Who owns access?
- Should Web3Forms be used with its current free tier, and which public recipient inbox should receive test submissions?

## What I need from you

Please provide or confirm these items before the milestone that uses them:

1. GitHub repository URL, or the requested name and visibility if a new GitHub repository should be created after sign-in. The local default branch will be `main`.
2. The confirmed portrait is `profile-cutout.png`; no further asset decision is needed.
3. Public profile content: headline, intro/bio, location, semester, graduation date, education wording, interests, goals, and current learning.
4. Approved skills and any approved levels.
5. Project details, screenshots, and GitHub/live links for each project you want public.
6. DecodeLabs role, dates, and work details.
7. Public certificate details and verification links.
8. Public Gmail/email, WhatsApp number, LinkedIn, and GitHub URLs.
9. A cleaned public CV, if one should be shown.
10. Accent colour and design screenshots, if available.
11. Vercel project/team access and the Supabase project to use.
12. Web3Forms recipient inbox and dashboard setup approval. The access key belongs in a local/deployment environment variable, not in chat or Git.

## Secret-handling rule

Do not paste Supabase service-role keys, deploy hooks, or other secrets into chat. They belong in the relevant local `.env` file (ignored by Git) and in the matching Vercel/Supabase/Web3Forms dashboard environment-variable settings. The Web3Forms access key is intended to be public, but it will still be stored through an environment variable as required by the scope.

## Handoff state

The local implementation is complete through M6. M7 still needs Vercel/Supabase/Web3Forms dashboard access, the real production URL, verified owner content, and a real contact-delivery test. Those external steps are documented in `docs/DEPLOYMENT.md` and do not require secrets to be pasted into chat.
