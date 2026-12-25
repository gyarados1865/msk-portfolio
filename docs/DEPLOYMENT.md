# Deployment

Live site: https://msk-portfolio-delta.vercel.app

## Vercel

The project `msk-portfolio` exists on the Hobby plan and is linked locally. GitHub is connected: merges to `main` deploy to production and other branches get previews. `npx.cmd --yes vercel deploy --prod` deploys the local folder.

1. The deploy hook `Portfolio publish` rebuilds `main`. Its URL is stored as the sensitive variable `VERCEL_DEPLOY_HOOK_URL`, which the admin Publish button needs. Never expose it as a `VITE_` variable.
2. Contact details appear once the Contact record is shown at `/admin` and published.
3. The build uses Vercel's production domain automatically. Set `VITE_SITE_URL` to use a custom domain, and add that domain to `supabase/config.toml`.

## Supabase

The free project `msk-portfolio` (ref `lgunnwdzmipkybxnwuxr`) is separate from TrackSure. Always pass `--remote=lgunnwdzmipkybxnwuxr` so commands cannot reach another project.

- **Schema:** `supabase db push --remote=<ref>` applies `supabase/migrations/`.
- **Sign-in settings:** `supabase config push --remote=<ref>` applies `supabase/config.toml`. Public sign-ups are off.
- **Drafts:** `supabase/drafts.sql` loads private, unconfirmed starting records.
- **Backup:** `npm run content:export` saves published records to `supabase/content-export.json`. Drafts are private and are not included.
- **Security check:** `npm run verify:security` tests live permissions with temporary accounts. Pass `SUPABASE_SECRET_KEY` for that one command only; never store it in a `VITE_` variable. Do not run it while a deployment is building: the build can read its temporary records and fail.

To set the owner, create the account under Authentication > Users, then run `insert into public.admin_owner (user_id) values ('OWNER-UUID');`. The owner chooses a password through "Set or reset password" on `/admin`. The database and the publish function both use `public.is_owner()`.

Uploaded images are public to anyone who has their address, even while a record is hidden. Do not upload private material.

## Phone app

See [`mobile/README.md`](../mobile/README.md). The app is not part of the website: `.vercelignore` keeps it out of deployments.

## Web3Forms

1. Confirm the current free-tier limits in the Web3Forms dashboard.
2. Create an access key for the recipient inbox.
3. Paste it into Contact > Contact form delivery at `/admin`, then publish. `VITE_WEB3FORMS_ACCESS_KEY` also works.
4. Send a real test message and confirm delivery before calling the contact flow complete.

## PowerShell login

Run `npx.cmd --yes vercel login` and approve the browser sign-in. Check with `npx.cmd --yes vercel whoami`. Run `npx.cmd --yes supabase login` only if needed and enter any verification code in that PowerShell window. Check access with `npx.cmd --yes supabase projects list`. These commands do not require global npm installs. Confirm the intended free account before provisioning resources.
