# Decisions

## 2026-12-22

- The repository is public at `gyarados1865/msk-portfolio`.
- The public site hides every personal data record with `verified: false`.
- The portrait is kept transparent and is served from `public/images/profile-cutout.png`.
- Web3Forms is called directly from the contact form because its access key is intended to be public; the key is still read from an environment variable.
- Supabase service-role credentials are not used in the browser. The publish action goes through `api/publish.ts`.
- `example.com` remains a placeholder in metadata, sitemap, and robots until the production domain is known.

## 2026-12-25

- Owner access has one source of truth, `public.admin_owner`. `SUPABASE_OWNER_ID` was removed.
- Storage files cannot be listed publicly. Images still load by address because the bucket is public.
- The admin form and the build share the same validation, so a confirmed record cannot break a deployment.
- Unknown addresses return a real 404 instead of the home page. Every public route is pre-rendered, so deep links still work without a catch-all rewrite.
- Pages use resized WebP portraits. The original PNG is kept unaltered.
- At the owner's request, about, skills and contact are edited at `/admin`. Each is a single record. Contact link environment variables were removed.
- Confirming a draft also shows it. A confirmed record that was hidden stays hidden when edited.
- The contact form falls back to a Gmail draft when no Web3Forms key is set, and never claims the message was sent.
- The phone app imports its fields, validation and publish code from `src/lib`, so it cannot drift from the web admin. It holds only public keys; database rules still decide who can write.
- Each build writes `build.json`, so the web admin and the app can tell when a publish is live.
- The web admin and the phone app share one picture editor written without a framework. The app shows it in a web view with no network access, from a generated script that a test keeps current.
- Skills from unconfirmed drafts are not added to Skills, because that page is public. Skills the site does not recognise go under Tools.
- Colours are named values in `src/styles.css` and `mobile/src/theme.tsx`. Lime is used for fills in both modes, but light mode uses a dark green for text so it stays readable. `public/theme.js` is a separate file because the security policy blocks inline scripts.
- Visits are counted in the portfolio's own Supabase project (`site_visits`). Reading Vercel's analytics in the admin would need a Vercel account token stored on the server. Visitors can only add through `count_visit`, which ignores unknown pages. Anyone could still call it repeatedly, so the numbers are a guide, not proof.
