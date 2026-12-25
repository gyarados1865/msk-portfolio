# Deployment

## Vercel

1. Import `gyarados1865/msk-portfolio` into Vercel.
2. Use the default Vite build settings: `npm run build`, output directory `dist`.
3. Add the variables in `.env.example` to the Vercel project. Keep provider secrets in Vercel, not Git or chat.
4. The build uses Vercel's production domain automatically. Set `VITE_SITE_URL` to override it with a custom HTTPS origin. Verify the canonical links, `robots.txt` and sitemap on the deployment.
5. Create a Vercel Deploy Hook and store its URL as `VERCEL_DEPLOY_HOOK_URL` for the server function. Do not expose it as a `VITE_` variable.

## Supabase

1. Create a project and enable Email/Password Auth with public sign-ups disabled.
2. Apply the files in `supabase/migrations/` once, in timestamp order, to the dedicated portfolio project. Verify that the public read policy requires both `is_published` and a boolean `payload.verified`. Never put private material in a public row or media bucket.
3. After creating the owner Auth account, insert its UUID into `public.admin_owner` in the SQL editor: `insert into public.admin_owner (user_id) values ('OWNER-UUID');`.
4. Add the project URL and anon key as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Set the same UUID in `SUPABASE_OWNER_ID` on Vercel. The publish function uses the public Supabase URL and publishable key, verifies the bearer token, then checks that UUID.
6. Run `supabase/migrations/20260101000001_storage.sql` for the `content-media` bucket and Storage RLS policies. Never use a service-role key in browser variables.

## Web3Forms

1. Confirm the current free-tier limits in the Web3Forms dashboard.
2. Create an access key for the recipient inbox.
3. Store it as `VITE_WEB3FORMS_ACCESS_KEY` in local `.env.local` and Vercel environment variables.
4. Send a real test message and confirm delivery before calling the contact flow complete.

## PowerShell login

Run `npx.cmd --yes vercel login` and approve the browser sign-in. Check with `npx.cmd --yes vercel whoami`. Run `npx.cmd --yes supabase login` only if needed and enter any verification code in that PowerShell window. Check access with `npx.cmd --yes supabase projects list`. These commands do not require global npm installs. Confirm the intended free account before provisioning resources.
