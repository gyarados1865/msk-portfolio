# MSK Admin

A phone app to add, edit, hide and delete portfolio content, publish it, and preview the live website. It uses the same owner login, form fields and checks as `/admin`.

## Run it on your phone

1. Install **Expo Go** from the Play Store or App Store.
2. In this folder, run `npm install` once, then `npx expo start`.
3. Keep the phone and computer on the same Wi-Fi. Scan the QR code with Expo Go on Android, or the Camera app on iPhone.

If the phone cannot connect, stop it and run `npx expo start --tunnel`.

`.env.local` holds the public settings listed in `.env.example`. Never put a secret or service-role key in it.

## Install it as a normal Android app

This does not need the computer afterwards. It needs a free [Expo account](https://expo.dev/signup).

1. `npx eas-cli@latest login`
2. `npx eas-cli@latest build --platform android --profile phone`
3. Open the link it gives on the phone and install the APK.

Or build it without a terminal, from the code on GitHub:

1. Open the [builds page](https://expo.dev/accounts/sibtain65/projects/msk-portfolio-admin/builds) and press **Build from GitHub**.
2. Choose `main`, Android and the `phone` profile.
3. When it finishes, open the build on the phone and install it.

These builds cannot see `.env.local`. They use the same three public settings from the project's `preview` environment on Expo, so change them in both places.

An iPhone app outside Expo Go needs a paid Apple Developer account.

## Notes

- After the code changes, an installed app needs a new build to show them. Raise `versionCode` in `app.json` first, then install the new APK over the old one.
- After changing `src/lib/picture-editor.ts`, run `npm run build:picture-editor` in the main folder.
- Set or reset the password on the website's `/admin` page.
- The sign-in is kept in the phone's encrypted storage. Sign out in the app before giving the phone to someone else.
- `npm run typecheck` checks the code. The shared rules are in `../src/lib`.
