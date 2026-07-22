# Gigvorax

A two-sided marketplace for booking bands, DJs, and solo artists for events and special occasions. Clients search and book performers; performers manage bookings, messages, and their profile.

## Stack

- **Frontend**: React 19 + Vite + Tailwind CSS v4, `react-router-dom`, `lucide-react`
- **Backend**: [Supabase](https://supabase.com) — Postgres database with Row Level Security, and Supabase Auth (email/password + optional Google/Facebook OAuth)

## Project structure

```
gigvorax/
├── frontend/   React + Vite + Tailwind app
├── supabase/   schema.sql, seed.sql, and full setup instructions
└── backend/    Earlier Spring Boot + MySQL scaffold — abandoned in favor of
                Supabase above, kept only for reference, not used by the app
```

## Running the app

```bash
cd frontend
npm install
npm run dev
```

Opens at `http://localhost:5173`. The whole UI is fully clickable right out of the box using bundled sample data — no Supabase project required. Every page (landing, search/filter, performer profiles + booking request, login/signup with role selection and social login buttons, messages, dashboard with client/performer views, leaderboard) works end-to-end against that mock data.

## Connecting to a real backend

The app talks to Supabase automatically as soon as `frontend/.env` has real project credentials in it — see **[`supabase/README.md`](supabase/README.md)** for the full walkthrough (create a project, run `schema.sql` + `seed.sql`, optionally enable Google/Facebook login, copy your API keys into `.env`). Until you do that, it just runs on mock data with no code changes needed either way.

## Deploying to Vercel

1. Push this repo to GitHub if it isn't already there.
2. In Vercel, **Add New... → Project** and import the repo.
3. Under **Root Directory**, select `frontend` (the repo has `frontend/`, `supabase/`, and `backend/` side by side, so Vercel needs to know which one to build). The Vite framework preset should be auto-detected from there, with `npm run build` / `dist` filled in automatically.
4. Under **Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with your real Supabase project's values (skip this if you want the deployed site to run on mock data instead).
5. Deploy. `frontend/vercel.json` is already in the repo and adds the rewrite rule this app needs — without it, refreshing or deep-linking to any route other than `/` (like `/dashboard` or `/performers/p1`) would 404, since this is a client-side-routed SPA.
6. If you enabled Google/Facebook login: in your Supabase project, go to **Authentication → URL Configuration** and add your new Vercel URL (e.g. `https://your-app.vercel.app/**`) to **Redirect URLs**. Without this, Supabase will reject the post-login redirect and social login will silently fail on the deployed site even though it works locally.

## What's built vs. what's next

**Done:**
- Full page set: landing, search/filter, performer profile + booking request modal, login/signup (role selection + social buttons), messages (threaded chat UI), dashboard (client/performer views with a demo role-switcher), leaderboard (top-rated / trending tabs), how-it-works.
- Supabase integration: email/password + optional Google/Facebook auth, Postgres schema with RLS for every table, a client-side data-access layer (`frontend/src/api/queries.js`) so every page works identically against mock data or the real database.
- A signed-in performer without a listing yet gets an onboarding form on their dashboard instead of seeing someone else's stats; once created, their real bookings show there and Accept/Decline actually update the `bookings` table.
- Booking requests from a performer's profile page write a real row to `bookings` when connected to Supabase.

**Next steps before a real public launch:**
- Demo/seed data (the sample performers, gigs, and bookings from `seed.sql`) is currently visible to every signed-in user via RLS `OR ... IS NULL` clauses — fine for a shared demo, but worth tightening once real users are onboarding for real.
- Uploaded photos/clips (the "Share an update" composer) use local, non-persistent object URLs — wiring this to **Supabase Storage** is the natural next step.
- Messages don't update live — a page reload is needed to see a new reply; **Supabase Realtime** would fix this.
- The Google/Facebook login buttons fail silently if OAuth isn't configured or errors — worth surfacing a real error state.
- No automated test suite yet.
