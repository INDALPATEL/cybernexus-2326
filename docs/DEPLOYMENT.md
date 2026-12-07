# Zero-cost deployment

The site can be served as static files. Local guest mode needs no account or environment variables. Hosted authentication and private completion sync use Supabase. No deployment credentials are bundled.

## Local build

Use Node 24 and npm from the project root.

```sh
npm ci
npm test
npm run build
npm run preview
```

Open the localhost URL printed by Vite. The build writes the deployable app to `dist/`. Vite preview is a local test server. Pages applies the production security headers at its edge.

## Optional Supabase Free backend

1. With the owner's authorization, create a new project in a **Free** organization. Retain its generated database password in a password manager.
2. Open SQL Editor in the new project. Run the entire contents of `db/001_foundation.sql` once, then `db/002_seed.sql`. Each file is transactional. The foundation expects a fresh schema. Keep existing production data and use new forward migrations for later changes.
3. In Authentication, enable the Email provider, require email confirmations and set a suitable password policy. Add the production app's exact HTTPS origin and path to **Site URL** and **Redirect URLs**. Add your local development origin separately while testing. The PKCE callback returns to that origin and path. Open confirmation and recovery links in the same browser that initiated the request.
4. Copy `.env.example` to `.env.local`. Enter the `https://PROJECT_REF.supabase.co` project URL and the **publishable** key from project settings. The legacy public anon key also works. Treat service-role and secret keys as private server credentials. This app never needs either.
5. In `public/_headers`, narrow the Supabase `connect-src` entry to your exact HTTPS project origin. To run permanently in guest mode, remove that entry. Rebuild after changing public variables or headers.
6. Register and confirm the owner's email. In the database dashboard, verify the owner's user UUID against the signed-in identity. Substitute that verified UUID in the following SQL, run by a database administrator.

```sql
update public.user_roles
set role = 'admin'
where user_id = '00000000-0000-0000-0000-000000000000'
returning user_id, role;
```

7. Visit `/#/admin` as the owner. Create a draft, publish it and confirm that it appears under **Account center → Owner publications**. Try the same admin route as a fresh learner, and check two accounts in separate browser profiles for isolation. Role management remains under database administrator control.
8. Complete an activity with a signed-in account, then sign in from another device and open the command center to check synchronization. Use **Sync now** after a network or quota failure. Guest activity and authenticated profiles occupy independent browser workspaces.
9. Supabase's built-in email provider restricts recipients and volume. For public registration or recovery, configure an authorized SMTP provider with a suitable free allowance, or continue using guest mode. Verify both flows with real inboxes before opening registration. [Supabase email guidance](https://supabase.com/docs/guides/auth/auth-smtp)

## Cloudflare Pages Free

Use an authorized Cloudflare Free account. For Direct Upload, follow these commands from the project root. Keep the requested project name only if it is available. Update `name` in `wrangler.toml` if Cloudflare requires a different name.

```sh
npm ci
npm run build
npx wrangler@4 login
npx wrangler@4 pages project create cybernexus2326 --production-branch main
npx wrangler@4 pages deploy dist --project-name cybernexus2326 --branch main
npx wrangler@4 pages deployment list --project-name cybernexus2326
```

Use the HTTPS URL Wrangler returns. If the project already exists under the intended account, skip the creation command. These deployment steps were checked against Cloudflare's documentation. No authenticated public deployment was performed. [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [Wrangler Pages commands](https://developers.cloudflare.com/workers/wrangler/commands/pages/)

For an authorized Git-integrated project instead, push the source to a repository you control, connect it in Cloudflare Pages, select the correct project root, set build command `npm run build`, output `dist`, and Node version `24`. Supply the same two public Supabase variables only if the backend is configured. Git integration and Direct Upload are distinct project setup choices. No GitHub remote is necessary for Direct Upload.

After publication, check home, a refreshed deep link such as `/#/academy`, sign-in callbacks, a disabled-WebGL browser, an offline revisit and the mobile layout. Inspect the response to `curl -I https://YOUR_ACTUAL_HOST/` for CSP, HSTS and `nosniff`. Check both the bundled intelligence snapshot and an official network refresh. Keep prior deployment IDs for rollback in Pages. Rebuild and redeploy after changes to frontend environment variables.

## Capacity and quotas

Official limits checked December 7, 2026. Confirm in the provider dashboard before provisioning.

| Service | Free allocation or limit | Application behavior |
|---|---|---|
| Cloudflare Pages | 500 builds/month, 20,000 files/site, 25 MiB/file | Static app uses local simulations; no server required for guest features. |
| Supabase PostgreSQL | 500 MB database/project | Personal completions use a unique user/activity key. On sync failure, learning remains available locally. |
| Supabase Auth | 50,000 monthly active users | Provider anti-abuse and email quotas apply independently. |
| Supabase Storage | 1 GB | This release uses bundled assets and local exports. |
| Cloudflare Workers | 100,000 requests/day on Workers Free | This build requires no Worker. |

See [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/) and [Supabase Free usage](https://supabase.com/docs/guides/platform/billing-on-supabase). Check egress, storage and auth usage in Supabase. Configure usage notifications and stay on Free. A paused or unavailable backend leaves browser progress available. Recheck provider terms before adding integrations.
