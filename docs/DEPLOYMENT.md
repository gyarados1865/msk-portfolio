# Deployment

Live site: https://msk-portfolio-delta.vercel.app

## Vercel

The project `msk-portfolio` exists on the Hobby plan and is linked locally. Until GitHub is connected, deploy with `npx.cmd --yes vercel deploy --prod`.

1. Install the [Vercel GitHub app](https://github.com/apps/vercel) for `gyarados1865/msk-portfolio`, then run `npx.cmd --yes vercel git connect`. Merges to `main` then deploy to production and pull requests get previews.
2. Create a deploy hook for `main` in the project's Git settings. Store its URL as the sensitive variable `VERCEL_DEPLOY_HOOK_URL`. The admin Publish button needs it. Never expose it as a `VITE_` variable.
3. Contact links and the form appear once their variables from `.env.example` are set and the site is redeployed.
4. The build uses Vercel's production domain automatically. Set `VITE_SITE_URL` to use a custom domain, and add that domain to `supabase/config.toml`.

## Supabase

The free project `msk-portfolio` (ref `lgunnwdzmipkybxnwuxr`) is separate from TrackSure. Always pass `--remote=lgunnwdzmipkybxnwuxr` so commands cannot reach another project.

- **Schema:** `supabase db push --remote=<ref>` applies `supabase/migrations/`.
- **Sign-in settings:** `supabase config push --remote=<ref>` applies `supabase/config.toml`. Public sign-ups are off.
- **Drafts:** `supabase/drafts.sql` loads private, unconfirmed starting records.
- **Backup:** `npm run content:export` saves published records to `supabase/content-export.json`. Drafts are private and are not included.
- **Security check:** `npm run verify:security` tests live permissions with temporary accounts. Pass `SUPABASE_SECRET_KEY` for that one command only; never store it in a `VITE_` variable.

To set the owner, create the account under Authentication > Users, then run `insert into public.admin_owner (user_id) values ('OWNER-UUID');`. The owner chooses a password through "Set or reset password" on `/admin`. The database and the publish function both use `public.is_owner()`.

Uploaded images are public to anyone who has their address, even while a record is hidden. Do not upload private material.

## Web3Forms

1. Confirm the current free-tier limits in the Web3Forms dashboard.
2. Create an access key for the recipient inbox.
3. Store it as `VITE_WEB3FORMS_ACCESS_KEY` in local `.env.local` and Vercel environment variables.
4. Send a real test message and confirm delivery before calling the contact flow complete.

## PowerShell login

Run `npx.cmd --yes vercel login` and approve the browser sign-in. Check with `npx.cmd --yes vercel whoami`. Run `npx.cmd --yes supabase login` only if needed and enter any verification code in that PowerShell window. Check access with `npx.cmd --yes supabase projects list`. These commands do not require global npm installs. Confirm the intended free account before provisioning resources.
