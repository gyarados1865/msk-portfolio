# Portfolio Website: Project Scope

**Owner:** Muhammad Sibtain Khan
**Build agent:** OpenAI Codex
**Design reference:** [Moxa Portfolio Template](https://dribbble.com/shots/18329565-Moxa-Portfolio-Template). Inspiration only; do not copy assets, code or exact layout. The owner adds screenshots to `docs/references/design/`.

## 1. Goal

A public portfolio where recruiters, clients and collaborators can see Sibtain's projects, experience, skills and credentials, and contact him.

## 2. Ground rules

1. Never invent content: no made-up projects, dates, credentials, links or achievements.
2. Unconfirmed items go in `docs/OWNER_INPUTS.md`. In data files, mark them `verified: false`. Production builds hide unverified entries and empty fields.
3. No dead buttons and no fake success messages.
4. No secrets in Git.
5. No direct or force pushes to `main`, and no `--no-verify`.

## 3. Stack

- React, TypeScript (strict), Vite, Tailwind CSS, React Router
- About, skills, contact, projects, certifications and experience in Supabase, loaded at build time through one content module
- Supabase Auth, Postgres and Storage for the admin panel
- Hosting: Vercel, with an SPA rewrite in `vercel.json` so deep links work
- Pre-render public routes so each has its own title and social preview
- No separate backend or Render service; one protected server function on Vercel triggers rebuilds

## 4. Pages

| Route             | Content                                                                                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`               | Hero (name, headline, intro, photo, location, "View My Work", "Contact Me"), social links, selected projects, expertise, experience summary, recent certifications, contact CTA |
| `/about`          | Bio, education, interests, goals, current learning, CV download (hidden until a CV exists)                                                                                      |
| `/projects`       | Cards with filters for category, technology and status                                                                                                                          |
| `/projects/:slug` | Overview, problem, solution, features, stack, personal contribution, screenshots, status, GitHub and live links                                                                 |
| `/experience`     | Timeline: organization, role, type, location, dates, responsibilities, achievements, technologies; each entry opens its own page                                                |
| `/certifications` | Grouped by issuer; search by title; filter by issuer, topic and year                                                                                                            |
| `/skills`         | Category cards                                                                                                                                                                  |
| `/contact`        | Gmail, WhatsApp, LinkedIn, GitHub and a form                                                                                                                                    |

`/admin` is the owner's login and editor (section 5). A 404 page is also required. Navigation collapses to a menu on mobile.

## 5. Features

**Projects.** Categories: Academic, Personal, Industrial Training, Final Year. Client or employment work is labelled only if the owner confirms it.

**Certifications.**

- Issuers: Microsoft, Anthropic, Google, Other. Adding one needs a data change only.
- Fields: title, issuer, completion date, expiry, certificate image, badge, credential ID, verification code, verification URL, skills.
- "Verify Credential" appears only with a real URL. A code gets a copy button with confirmation. Certificate images open in a preview.

**Skills.** Categories: Frontend, Backend, Mobile, Databases, Languages, Tools, APIs and Integrations. No percentage bars. Levels (Learning, Familiar, Working Knowledge, Proficient) only if the owner approves each one.

**Admin panel.**

- A small flash icon at the bottom left of the footer opens `/admin`. Give it the label "Owner login" for screen readers. No other links to it; `noindex`, not in the sitemap.
- One owner account, public sign-ups disabled.
- Edit the about, skills and contact pages. Add, edit, delete and hide projects, certifications and experience. Upload images and a PDF CV.
- Row Level Security on tables and Storage allows writes only from the owner's user ID. The icon and route are not security.
- The secret/`service_role` key never reaches the browser.
- "Publish" calls a server function that checks the owner's session, then triggers the Vercel deploy hook.
- Dark is the usual look. A switch on the website and in the phone app changes to light mode, and the choice is remembered.
- Projects and Certifications can be shown as a list or a grid.
- The website admin shows visitor totals by day, page and source. Only totals are stored, never anything about an individual visitor.
- Motion is decorative. Everything stays readable without it, and it is off for visitors who ask their device for less motion.
- Pictures can be cropped, zoomed, rotated, resized and filtered before upload, in `/admin` and in the phone app.
- Saving a confirmed role or project adds its new skills to Skills. The day in its dates is optional.
- A private Expo phone app in `mobile/` does the same work with the same login and rules, and previews the live site.
- Keep SQL migrations and a content export in the repo (free projects may pause and lack backups).

**Contact form.**

- Fields: name, email, organization (optional), subject, message, all validated.
- Without a Web3Forms key, the form opens a ready-to-send draft in the visitor's Gmail and says so.
- Service: Web3Forms (check current free limits before integrating). Its access key is designed to be public; store it in an environment variable anyway.
- Include a honeypot, a loading state, and real success and error states.

## 6. Design and quality

- Dark-first, editorial layout, strong type, one accent colour, at most two font families
- Subtle motion that respects `prefers-reduced-motion`
- Works from 360 px to desktop with no horizontal scroll
- Semantic HTML, keyboard access, visible focus, alt text, WCAG AA contrast
- SEO: titles, descriptions, Open Graph, canonical URLs, favicon, sitemap, `robots.txt`
- Optimized, lazy-loaded images
- Lighthouse on mobile: at least 90 for Performance, Accessibility, Best Practices and SEO

## 7. Initial content (all to be verified)

**Profile:** BS Computer Science, Air University Islamabad; 7th semester (confirm); Attock / Islamabad; focus on software development.

**Skills:** HTML, CSS, JavaScript, React, Blazor, Flutter, Dart, Node.js, Express.js, REST APIs, JWT, Firebase Authentication and Realtime Database, PostgreSQL, Supabase, Neon, Prisma, Visual Studio 2022, Git, GitHub, Postman, Swagger, Vercel, Render.
_Confirm whether to add:_ TypeScript, Python, SQL, PL/SQL, MongoDB.

| Project                | Known details                                                                         | To confirm                     |
| ---------------------- | ------------------------------------------------------------------------------------- | ------------------------------ |
| Matchify (Final Year)  | Multi-role sports ground booking and management platform; Prisma, Supabase/PostgreSQL | Personal role, features, links |
| TrackSure AU           | Blazor Web App, .NET, Supabase; manual attendance, dashboard                          | Status, links                  |
| Feasto / FiestO        | Restaurant management system                                                          | Spelling, stack, features      |
| Bill Tracker           | Blazor desktop app, CRUD, database                                                    | Database, links                |
| Flutter app            | Flutter, Firebase Auth and Realtime Database, REST APIs                               | Name, features                 |
| Flixinhio              | Mobile-first streaming interface, HTML/CSS/JS, watchlist                              | Status, links                  |
| Educore                | Student management: React, Node, Express, PostgreSQL, Prisma                          | How much is implemented        |
| Student Management API | REST, JWT, bcrypt, Swagger, Render                                                    | Whether deployment is live     |

_Possible additions:_ Lost and Found (React, Vite, Express, TypeScript, Prisma, Neon), Activity Observer, Advanced POS System, GitHub-inspired version control system, Wordly, WAT practice app, university network design (Cisco Packet Tracer).

**Experience:** DecodeLabs Industrial Training Program, Batch 2026. Role, dates and work to be confirmed.

**Portrait:** the owner has placed `profile-cutout.png` in the project root.

- During M1, move it to `public/images/profile-cutout.png`. If it has another name, ask which image to use. Do not leave a copy in the root or overwrite an existing file.
- Use it as the home page hero portrait, with alt text. Optimize its size and keep the transparency.
- Do not alter the face. Any accent shape behind it is original CSS or SVG.

## 8. Repository and agent setup

**This file starts in the project root.** During M1, move it to `docs/PROJECT_SCOPE.md`, leave no copy behind, and point `AGENTS.md` and `README.md` to the new path. During M0, read it from the root.

```
AGENTS.md              rules Codex reads first
README.md              setup and links
.agents/skills/portfolio-content/SKILL.md
docs/  PROJECT_SCOPE.md  PLAN.md  PROGRESS.md  DECISIONS.md
       OWNER_INPUTS.md  DEPLOYMENT.md  references/
public/  src/  tests/  .husky/  .github/workflows/
```

- **AGENTS.md:** keep it short: commands, ground rules, links to `docs/`.
- **Content skill:** read the data types, use only owner-provided facts, edit the data file, check required fields and duplicate IDs, run checks, summarize.
- **Git hooks (Husky):** pre-commit runs format check, lint and typecheck; commit-msg enforces Conventional Commits; pre-push runs tests and build.
- **CI:** GitHub Actions runs the same checks on every pull request.
- **Codex hooks:** add only if the installed version supports them, and test before calling them active.

## 9. Workflow

For each milestone: create a branch, implement, run checks, review the diff, commit, push, confirm the push, open a pull request and update `PROGRESS.md`. **Sibtain reviews and merges.** Then start the next milestone from the updated `main`. Vercel gives each pull request a preview and deploys `main` to production.

Report blockers (authentication, network, failing checks) as they are. Ask before changing repository visibility, overwriting existing work or adding paid services.

## 10. Milestones

| #   | Deliverable                                                          | Done when                                                        |
| --- | -------------------------------------------------------------------- | ---------------------------------------------------------------- |
| M0  | Inspect repo and remotes; write `PLAN.md`                            | Sibtain approves the plan                                        |
| M1  | App setup, docs, lint, tests, hooks, CI                              | App runs and checks pass                                         |
| M2  | Design tokens, layout, navigation, shared components                 | Responsive on mobile and desktop                                 |
| M3  | Data types and all pages                                             | Every route works from data files                                |
| M4  | Filters, project details, certification tools, contact form          | A real test message arrives                                      |
| M5  | Supabase schema, security policies, flash icon, admin panel, Publish | Owner can edit and publish; logged-out and non-owner writes fail |
| M6  | Accessibility, SEO, performance, tests                               | Section 6 targets met                                            |
| M7  | Vercel production, final docs                                        | Live URL checked on phone and desktop                            |

## 11. Definition of done

- `npm run lint`, `typecheck`, `test` and `build` pass, with real output recorded
- Tests cover navigation, filters, certification grouping, copy button and form validation
- All links and the contact form work in production
- Nothing unverified is visible
- Security tests show only the owner can write
- Handover lists the live URL, commit hashes, test results and open owner inputs

## 12. Owner inputs needed

- [ ] Headline, bio, photo, semester and graduation date
- [ ] GitHub, LinkedIn, public email
- [ ] WhatsApp number (it will be publicly visible)
- [ ] CV (remove anything you don't want public)
- [ ] Project details, screenshots and links
- [ ] DecodeLabs role, dates and work
- [ ] Certificates and verification details
- [ ] Accent colour, design screenshots, custom domain (optional)

Missing content does not block development.
