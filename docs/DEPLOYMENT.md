# Deployment

## Vercel

1. Import `gyarados1865/msk-portfolio` into Vercel.
2. Use the default Vite build settings: `npm run build`, output directory `dist`.
3. Add the variables in `.env.example` to the Vercel project. Keep provider secrets in Vercel, not Git or chat.
4. Set `VITE_SITE_URL` to the real production URL and replace the `example.com` placeholders in `public/robots.txt`, `public/sitemap.xml`, and `index.html`.
5. Create a Vercel Deploy Hook and store its URL as `VERCEL_DEPLOY_HOOK_URL` for the server function. Do not expose it as a `VITE_` variable.

## Supabase

1. Create a project and enable Email/Password Auth with public sign-ups disabled.
2. Run `supabase/migrations/20260101000000_content_items.sql`.
3. After creating the owner Auth account, insert its UUID into `public.admin_owner` in the SQL editor: `insert into public.admin_owner (user_id) values ('OWNER-UUID');`.
4. Add the project URL and anon key as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Add the owner UUID as `VITE_SUPABASE_OWNER_ID` and `SUPABASE_OWNER_ID`.
6. Run `supabase/migrations/20260101000001_storage.sql` for the `content-media` bucket and Storage RLS policies. Never use a service-role key in browser variables.

## Web3Forms

1. Confirm the current free-tier limits in the Web3Forms dashboard.
2. Create an access key for the recipient inbox.
3. Store it as `VITE_WEB3FORMS_ACCESS_KEY` in local `.env.local` and Vercel environment variables.
4. Send a real test message and confirm delivery before calling the contact flow complete.
