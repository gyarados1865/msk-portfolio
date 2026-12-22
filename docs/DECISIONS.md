# Decisions

## 2026-12-22

- The repository is public at `gyarados1865/msk-portfolio`.
- The public site hides every personal data record with `verified: false`.
- The portrait is kept transparent and is served from `public/images/profile-cutout.png`.
- Web3Forms is called directly from the contact form because its access key is intended to be public; the key is still read from an environment variable.
- Supabase service-role credentials are not used in the browser. The publish action goes through `api/publish.ts`.
- `example.com` remains a placeholder in metadata, sitemap, and robots until the production domain is known.
