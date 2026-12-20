# Linen — to-do-list

A responsive personal task-list app built with React, Vite, Tailwind CSS, and Supabase. Users can sign in with email/password or Google, manage multiple lists and tasks, switch between light and dark themes, and share a list by email with another account.

The app no longer ships with sample/dummy lists. A new user starts with an empty workspace and creates their first list.

## Features

- Email/password sign-up and sign-in (Supabase Auth; email confirmation if enabled in your project).
- Google OAuth (requires Google Cloud + Supabase provider/redirect configuration; see below).
- Create, rename, and delete lists.
- Add, edit, complete, and delete tasks.
- Responsive desktop/mobile workspace.
- Light/dark theme toggle, persisted in `localStorage` under `linen-theme` (system preference on first visit).
- Share a list by email with another account (owner-only). The invitee needs a Supabase account; after they sign in, the list appears in their workspace on their next load/refresh (there is no realtime sync) and they can edit tasks. The owner can view members in the Share dialog.
- Row-Level Security (RLS) in Postgres: lists/tasks are scoped to the owner or list members.

## Tech stack

- React 19, Vite 8, Tailwind CSS 4, React Router 7, Supabase JS 2, lucide-react.
- Supabase Postgres + Auth (Auth is used for email/password and Google OAuth).
- The versions in `package.json` are the source of truth. Node 20+ is a reasonable baseline; check the requirements for your Vite/React versions.

## Prerequisites

- Node.js 20+ and npm (or the Node version required by your Vite/React toolchain).
- A Supabase project (the free tier is fine).
- Optional: a Google Cloud project/OAuth client if you want to use the Google button.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a Supabase project:

   - Supabase dashboard → New project.
   - Open Settings → API and copy the Project URL and the publishable (or anon) key.
   - Use the publishable key in the client. Never use the `service_role`/secret key in browser code.

3. Add environment variables:

   Create `.env` (or `.env.local`) in the project root:

   ```bash
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=<publishable-or-anon-key>
   ```

   - The app reads these exact names in `src/lib/supabase.js`.
   - Restart `npm run dev` after changing them; Vite only loads env vars at startup.
   - For a production build/deploy, set these in the host's build environment. Vite inlines `VITE_*` variables at build time.
   - Do not commit `.env` or the service-role/secret key.

4. Apply the database schema:

   - The complete schema is the single file `supabase/migrations/001_initial_schema.sql`.
   - Option A: Supabase dashboard → SQL Editor → paste and run the file.
   - Option B: Supabase CLI (install and link your project), then `supabase db push` (or use the CLI's local/reset flow for a local database, depending on your setup).
   - The schema creates `lists`, `tasks`, `profiles`, and `list_members`; enables RLS; adds policies, helper functions, share RPCs, the signup profile trigger, the list-owner membership trigger/backfill, and the `lists.user_id` default (`auth.uid()`). The app's create-list insert omits `user_id` and relies on that default.
   - The file is written to be re-runnable (`create table if not exists`, `create or replace`, drop/create policies, `on conflict` backfills, idempotent grants/default), but for a clean setup use a fresh Supabase project. If you already applied the old split migrations (001–004), either use a fresh project or verify the consolidated file on a scratch project first.

5. Configure Google OAuth (optional; the button is wired):

   - Google Cloud Console: create/select a project, configure the OAuth consent screen, and create an OAuth client (Web application). Add the authorized redirect URI shown by Supabase for the Google provider, typically `https://<project-ref>.supabase.co/auth/v1/callback` (or your custom auth domain's callback). Do not use the app URL.
   - Supabase → Authentication → Providers → Google: enable it and paste the Client ID/Secret; save.
   - Supabase → Authentication → URL Configuration: set the Site URL to your app URL and add the app origins to Redirect URLs, e.g. `http://localhost:5173/**` for the Vite dev server, `http://localhost:3000/**` if you run/preview on port 3000, and the production origin/** (plus `http://127.0.0.1:5173/**` if you use that). The app's OAuth `redirectTo` is `window.location.origin + "/"`, so the origin you actually use must be allowed. If you access a deployed domain but Supabase redirects to localhost:3000, the Site URL/Redirect URLs are likely set to localhost:3000; update your url configuration on supabase..

6. Run the app locally:

   ```bash
   npm run dev
   ```

   Open the URL Vite prints (default `http://localhost:5173`). If you use a different port (e.g., 3000), add that origin to Supabase Redirect URLs (and use it consistently); the OAuth redirect uses the current origin.

   - Production build/preview: `npm run build`, then `npm run preview` (Vite preview defaults to 4173; configure the port if needed). The env vars must be present at build time for Vite to inline them.

7. Use the app:

   - Sign up/in with email/password. If email confirmation is enabled in Supabase Auth, confirm before the app treats you as signed in; otherwise sign in.
   - Create a list, add tasks, edit/complete/delete tasks, and toggle the theme.
   - Share: open the list options (inline on desktop; the ellipsis on mobile) → Share → enter the invitee's email. The invitee must have an account. They see the list on their next load/refresh and can edit tasks. The owner sees members in the Share dialog. Removing members is not implemented.
   - There is no seed/dummy data; new users create their own lists.

## Data model / schema

The complete schema is in `supabase/migrations/001_initial_schema.sql` (a single file).

- `public.lists`: `id`, `user_id` (owner; defaults to `auth.uid()`), `name`, `created_at`.
- `public.tasks`: `id`, `list_id` (FK → `lists`, cascade), `user_id`, `text`, `done`, `created_at`.
- `public.profiles`: `id` (references `auth.users`), `email` (lowercase, unique), `username`; created by a trigger on `auth.users` insert and backfilled for existing users.
- `public.list_members`: `list_id`, `user_id` (references `profiles`), `role` (`owner`/`editor`/`viewer`), `created_at`; owner memberships are backfilled and added by a trigger when a list is created.
- Helper/RPC functions: `list_role`, `can_access_list`, `can_manage_list`, `share_list_by_email`, `fetch_list_members`.
- RLS: users can read their own/shared lists; owners can update/delete lists; members can read shared tasks; editors can create/update/delete tasks; owners can add/remove members; the share RPC checks ownership and looks up the profile by email. The app's create-list insert omits `user_id` and relies on the column default; the insert policy checks `auth.uid() = user_id`.
- The schema is idempotent (`if not exists`, `create or replace`, drop/create policies, `on conflict`, idempotent defaults/grants), but use a fresh project for a clean setup and verify on a scratch project if you're migrating an existing database.

## Project structure

- `src/pages`: sign-in, sign-up, and workspace pages.
- `src/components/workspace`: desktop/mobile workspace, lists sidebar, task sheet/item, list modals, and the share modal.
- `src/services`: `authService.js` (Supabase auth operations, including Google OAuth) and `listService.js` (lists/tasks/share queries and RPC calls).
- `src/context`: `AuthContext.jsx` (session/user/auth operations) and `ThemeProvider.jsx`/`ThemeContext.jsx` (dark mode).
- `src/hooks`: `useAuth.js`, `useTheme.js`, and related hooks.
- `src/lib/supabase.js`: Supabase client (reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`).
- `supabase/migrations/001_initial_schema.sql`: the complete database schema.

## Troubleshooting

- OAuth redirects to `localhost:3000` or the wrong origin: the app's `redirectTo` is `window.location.origin`, so the origin serving the app must be allowed in Supabase → Authentication → URL Configuration → Redirect URLs, and the Site URL should be the app URL. If you run on port 3000, add `http://localhost:3000/**` (or use the default 5173); if deployed on a domain, add that domain. Also verify the Google Cloud authorized redirect URI is the Supabase callback, not the app URL. If the deployed app is on a domain but redirects to localhost:3000, the Site URL is likely localhost:3000 or the deployed bundle is stale; update the config and redeploy.
- CORS/failed fetch: check the Supabase URL/key names and values, restart the dev server after `.env` changes, use https, ensure the project is active, and that the request is authenticated.
- Theme: stored in `localStorage["linen-theme"]`; the first visit uses the system preference.

## Security

- Use the publishable/anon key in the client; never commit the service-role/secret key. RLS is the access control; the share RPCs check ownership. Keep Google credentials in Supabase/Google Cloud, not in the client.
- The publishable key is exposed to the browser by design; RLS protects the data. If you don't need sharing, you can still use the full schema (or remove the sharing objects and adjust the app).
- The schema includes the share-by-email flow. The invitee must have an account; the app does not send email invites.

## Known limitations / not wired

- No realtime sync; changes appear after a reload/retry (the app refetches on mount/retry; mutations update local state from server responses).
- Member removal is not implemented (the schema/policy supports it; the UI only shares and views members).
- The "Keep me signed in" checkbox is not wired to Supabase session persistence (the client persists sessions by default).
- The app does not seed sample lists; new users create their own.

## Test Account
- Email: amobkahuna8344@gmail.com
- Password: N3_n2NpIv+"(sM9"v<e?

## License

See `LICENSE`.