# Connecting Gigvorax to Supabase

The app works out of the box with mock data and needs no setup. Follow these
steps only when you're ready to switch it over to a real backend.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in (or create a free account).
2. Click **New project**, pick an org, name it (e.g. `gigvorax`), set a database
   password (save it somewhere — you won't need it for this app, but Supabase
   requires one), and choose a region close to your users.
3. Wait a minute or two for the project to finish provisioning.

## 2. Run the schema and seed SQL

1. In your project's dashboard, open **SQL Editor** in the left sidebar.
2. Click **New query**, paste in the entire contents of `supabase/schema.sql`,
   and click **Run**. This creates every table, enables row-level security,
   and sets up the trigger that auto-creates a `profiles` row on signup.
3. Open another new query, paste in the entire contents of `supabase/seed.sql`,
   and click **Run**. This loads the same demo performers, gigs, reviews,
   bookings, and message threads that used to live in `src/api/mockData.js`,
   so the app looks identical the moment it's connected.

Both files are safe to re-run if you need to reset — inserts are guarded with
`ON CONFLICT DO NOTHING` (or an equivalent existence check).

## 3. Enable auth providers (optional)

Email/password auth is on by default. If you want the Google/Facebook buttons
on the Signup page to actually work:

1. Go to **Authentication -> Providers** in the dashboard.
2. Enable **Google** and/or **Facebook**, and follow Supabase's linked guide to
   create OAuth credentials with each provider and paste them in.
3. If you skip this, the social buttons will show a Supabase error toast when
   clicked — everything else (email/password signup and login) still works.

## 4. Copy your API credentials into the app

1. In the dashboard, go to **Project Settings -> API**.
2. Copy the **Project URL** and the **anon / public** key (NOT the
   `service_role` key — that one must never be shipped to a browser).
3. In the `frontend/` folder, copy `.env.example` to a new file named `.env`:
   ```
   cp .env.example .env
   ```
4. Paste your values in:
   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
   ```
5. Restart the dev server (`npm run dev`) if it was already running — Vite
   only reads `.env` at startup.

That's it — the app detects the env vars automatically (see
`src/api/supabaseClient.js`) and switches every page from mock data to live
Supabase queries. If you ever remove or blank out the `.env` file, the app
falls back to mock data again with no code changes needed.

## What's still mock/local-only

This integration covers **auth + database + file storage**. One thing
intentionally still works the way it did before, and would need a follow-up
feature to go fully live:

- **Messages** are read/written from the database, but don't update live —
  you need to reload the page to see a new reply. Wiring this to **Supabase
  Realtime** (`supabase.channel(...).on('postgres_changes', ...)`) would make
  it live.

Uploaded photos/clips (performer avatar/cover, account avatar, and timeline
posts via the "Share an update" composer) go through **Supabase Storage** —
see the `media` bucket + its RLS policies at the bottom of `schema.sql`, and
`frontend/src/api/storage.js`. Each upload lands under
`media/<your-user-id>/<folder>/...` and the resulting public URL is what gets
saved to the database, so it persists across reloads and is visible to
everyone — not just local object URLs anymore. In mock mode (no Supabase
project configured) uploads still fall back to a local object URL, which is
fine since mock/demo data resets on every reload regardless.

## Your own performer profile

Signing up doesn't automatically create a `performers` row for you. If you
sign in and switch to "Performer view" on the Dashboard with no listing of
your own yet, you'll see an onboarding form instead of someone else's stats —
fill it in once and that becomes your real listing, with your own bookings
and an Accept/Decline flow that actually updates the `bookings` table.
