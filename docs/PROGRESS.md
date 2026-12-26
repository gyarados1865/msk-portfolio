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
- Deployment preparation on `fix/production-deployment` uses a verified build snapshot, pre-rendered HTML, generated canonical and social metadata, and an owner check before showing the editor. The contact form stays hidden until Web3Forms is configured.
- Local checks found 14 passing tests, including mocked owner and non-owner publish requests. The local build produced eight route documents. A scan of the output found no draft location, education, training organization, or Matchify text.
- Still pending are the signed-in Vercel deployment, a dedicated Supabase project, live access-policy tests, full create/edit/delete and upload workflows, inbox delivery, and mobile and desktop verification. The provider CLI cache and local links are ignored by Git.

## 2026-12-25 — Production, database and editor

This entry replaces the earlier M4 to M7 statuses.

Done:

- Live site: https://msk-portfolio-delta.vercel.app, deployed with the Vercel CLI from `feat/complete-portfolio`.
- Separate free Supabase project `msk-portfolio` with four migrations applied and public sign-ups disabled. TrackSure was not changed.
- The scope's known projects and training entry are loaded as private, unconfirmed drafts.
- Admin add, edit, delete, hide and image upload, plus password setup by email.
- Certification topic and year filters, credential details and image previews. Project features, links and screenshots.
- Home page experience and certification summaries. Empty sections are hidden.
- Portrait reduced from 1.8 MB to about 32 KB at the default size. Social preview image, security headers and real 404 responses.

Verified:

- 24 automated tests, lint, type checks and build pass.
- 24 live permission checks pass (`npm run verify:security`): logged-out visitors and non-owner accounts cannot write, upload, list files or see drafts.
- Mobile Lighthouse on production: home 98/100/100/100, about and contact 100/100/100/100 (performance, accessibility, best practices, SEO).
- No horizontal overflow at 360 px on the eight main routes.

Not done or not verified:

- Owner account: waiting for the owner's choice of login email. The editor has component tests, but has not been used end to end in a browser with an owner session.
- GitHub connection and deploy hook: Vercel's GitHub app must be installed by the owner. Until then the Publish button reports that it is not configured.
- Contact form: hidden until a Web3Forms key is set. No real message has been sent.
- Personal content: still unconfirmed and hidden. See [`OWNER_INPUTS.md`](OWNER_INPUTS.md).
- Project, certification and experience pages have not been checked in production with real records.
- Testing on a physical phone.

## 2026-12-25 — Animations, dates and pictures

- Hero entrance, page transitions, scroll reveals, hover effects, scroll progress bar and a portrait that follows the mouse slightly. All motion is off when the visitor's device asks for reduced motion.
- Date pickers for projects, experience and certifications. End dates cannot precede start dates. Earlier month text such as "July 2026" still works. Newest entries are listed first.
- Picture upload for projects, experience (logo and pictures) and certifications. Pictures are resized to at most 1800 px and lose hidden camera data before upload.
- Checked locally with temporary sample records: editor, uploads, dates and all populated page layouts at 360 px and 1280 px.
- The owner published the first record, DecodeLabs, through the editor.
- Still open: GitHub connection and Publish button, contact form delivery, remaining owner content, and a physical phone check.

## 2026-12-25 — Editable pages, details and contact

- About, Skills and Contact are edited at `/admin` beside projects, certifications and experience.
- Forms have month and year lists, "I currently work here", employment and location types, skill tags, contributors, character counts and a PDF CV upload.
- Experience entries and project cards are clickable. Each experience entry has its own page with its details and pictures.
- Contact page shows the owner's Gmail and a numbered form. Without a Web3Forms key it opens a Gmail draft in the visitor's account.
- GitHub is connected to Vercel, and the deploy hook for Publish is stored.
- Verified: 31 tests, lint, types, build and the live permission checks pass. All pages open by clicking on the live site. Mobile Lighthouse: contact 96/100/100/100, experience detail 97/100/100/100. No overflow at 360 px with sample records.
- Not verified: Publish pressed by the signed-in owner, saving the new forms with the real owner login, a real PDF upload, message delivery, and a physical phone.

## 2026-12-25 — Arrows, flash icon and contact links

- Removed the arrow beside links and buttons. The footer login icon is now a flash.
- Tests confirm each contact link appears in the footer and on the contact page once it is added at `/admin`, and stays hidden until then.
- The browser tab icon is now the MSK logo.

## 2026-12-25 — Certificate pages, delete dialog and phone app

- Certificates open their own page with the certificate, badge and credential details. The owner's photo is also on the About page.
- Deleting asks inside the page instead of with a browser popup. Publish now reports when the new version is live.
- `mobile/` holds an Expo (SDK 58) admin app: sign in, add, edit, hide, delete, upload, publish and preview the live site.
- Verified: website tests, lint, types and build. The app type-checks, bundles for Android and iPhone, and its main flows were run in a browser with sample data.
- Not verified: the app on a physical phone, including its photo and PDF pickers, encrypted sign-in storage and website preview.

## 2026-12-25 — Picture editor, automatic skills and optional day

- Pictures open in an editor before upload: crop, zoom, rotate, resize and three filters. It works the same in `/admin` and the phone app.
- Saving a confirmed role or project adds its new skills to Skills.
- Role and project dates have an optional day. Without it, the site shows only month and year.
- Verified: website tests, lint, types and build. Every editor control was checked by reading the pixels of the result. Saving was run in a browser with sample data.
- Not verified: the picture editor inside the installed app on a physical phone, and on an iPhone.

## 2026-12-25 — Light mode, card views and contact photo

- Added a light and dark switch to the website and the phone app, and a list and grid switch to Projects and Certifications.
- The About page shows the text and details beside a smaller photo, so they fit on one screen. The photo leans towards the mouse and answers a hover or touch.
- The owner's photo is on the Contact page. The large "Credentials." heading is gone from the home page.
- Verified: all public pages meet 4.5:1 text contrast in both modes and do not overflow at 360 px. The app's list, form and dialogs were viewed in light mode with sample data.
- Not verified: the app's light mode on a physical phone.

## 2026-12-25 — More interactive motion

- Headings rise in word by word. Cards tilt under the mouse and buttons lean towards it.
- Changing between light and dark spreads out from the button. Changing between list and grid glides the cards.
- Skill names move across the home page in one looping line, which pauses under the mouse.
- While scrolling, the timeline line draws itself and the contact banner widens.
- Verified in Chrome at 1280 px and 360 px and with reduced motion: no errors, no sideways overflow and nothing left hidden. Scrolling the home page held 60 frames a second on the development computer.
- Not verified: Safari, Firefox and a physical phone.

## 2026-12-25 — Visitor numbers in the admin

- Added `site_visits` and `count_visit` to the live database, and a Visitors section to the website admin.
- Devices the owner has signed in on, the phone app's preview, `/admin` and local copies are not counted.
- Verified: all 31 live security checks pass, and the section was viewed with sample numbers at 1280 px and 360 px.
- Not verified: the section with the real owner login.

## 2026-12-25 — Drafts removed from the repository

- Removed `supabase/drafts.sql`, the old starter content in `src/data/content.ts` and the draft project details in the docs. The owner's records in the admin were not changed.
- Verified: the built website is identical to the one before, apart from its build time. The details remain in the Git history.

## 2026-12-26 — Phone home page and project cards

- Project cards no longer list skills. They are shown on each project's own page, and the technology filter still works.
- On phones up to 600 px wide, the two main buttons fill the width and the contact links share one line, also in the footer.
- Verified at 320, 360 and 412 px. The home page header, top section and footer measure the same as before at 1280 px.

## 2026-12-26 — Pinned projects and skills

- The owner can pin up to 3 projects and 6 skills to the home page, on the website and in the phone app. The newest ones fill any free places.
- Projects have a Pin button in the list. Skills are pinned in the Skills form.
- The Skills record now remembers the order in which skills are added. Skills added before this keep their old order.
- Messages in the owner list stay in view while scrolling.
- No database change is needed. The phone app needs a new build to show the pin controls.
- Checked in Chrome with test records at 1280 and 360 px. The pin controls were not tried on a physical phone.

## 2026-12-26 — Security review

- Reviewed secrets, Git history, sign-in, database rules, the publish endpoint, forms, headers and packages.
- The content security policy now allows only this project's database and pictures. Other sites can no longer read pages through the browser.
- The publish endpoint rejects malformed sessions before contacting the database, and handles services that do not answer.
- Contact answers have length limits.
- The phone app uses a fixed version of `minimatch`.
- `20260101000006_security_audit.sql` limits visit counting. It is applied to the live database.

## 2026-12-27 — False publish error

- Publishing could report a failure although the rebuild had started, because the server waited only 8 seconds for Vercel. A slow answer now counts as started, and the editor waits for the new version as before.
- A real refusal now shows Vercel's status code.
