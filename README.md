# Gigvorax

A two-sided marketplace for booking bands, DJs, and solo artists for events and special occasions. Clients search and book performers; performers manage bookings, messages, and their profile.

## Stack

- **Frontend**: React (JavaScript) + Vite + Tailwind CSS, `react-router-dom`, `axios`, `lucide-react` / `react-icons`
- **Backend**: Spring Boot 3.3 (Java 21), Spring Security + JWT, Spring Security OAuth2 Client (Google/Facebook), Spring Data JPA
- **Database**: MySQL (local dev). A Supabase/Postgres profile placeholder is included for when you're ready to deploy online.

## Project structure

```
gigvorax/
├── frontend/         React + Vite + Tailwind app
└── backend/          Spring Boot API
    └── db/schema.sql   Reference copy of the MySQL schema (Hibernate creates it automatically in dev)
```

## Running the frontend

```bash
cd frontend
npm install
npm run dev
```

Opens at `http://localhost:5173`. The whole UI is browsable right now using sample data in `src/api/mockData.js` — no backend required. Every page (landing, search/filter, performer profiles + booking modal, login/signup with role selection and social login buttons, messages, dashboard with client/performer views, leaderboard) works end-to-end against that mock data.

When the backend is ready, flip the flag in `src/api/client.js`:

```js
export const USE_LIVE_API = true
```

`AuthContext` and `BookingModal` already call the real endpoints when this is `true`; they just fall back to mock data/responses when it's `false`.

## Running the backend

**Prerequisites:** Java 21, Maven, and a MySQL server running locally.

```bash
# 1. Create the database (or let the app do it automatically on first run)
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS gigvorax;"

# 2. Run the app
cd backend
mvn spring-boot:run
```

This starts the API at `http://localhost:8080`. On first run, `DataSeeder` inserts a few sample accounts so you have something to log in with immediately:

| Email | Password | Role |
|---|---|---|
| `client@example.com` | `password123` | Client |
| `nova@example.com` | `password123` | Performer (DJ) |
| `velvetkeys@example.com` | `password123` | Performer (Band) |
| `lia@example.com` | `password123` | Performer (Solo Artist) |

### Environment variables

None are required for local dev — sensible defaults are baked into `application.properties` / `application-local.properties`. Override any of these as needed:

| Variable | Purpose | Default |
|---|---|---|
| `DB_HOST`, `DB_PORT`, `DB_NAME` | MySQL connection | `localhost`, `3306`, `gigvorax` |
| `DB_USERNAME`, `DB_PASSWORD` | MySQL credentials | `root`, *(empty)* |
| `GIGVORAX_JWT_SECRET` | Secret used to sign JWTs — **set a real one before deploying anywhere shared** | dev placeholder |
| `GIGVORAX_FRONTEND_URL` | Allowed CORS origin / OAuth2 redirect target | `http://localhost:5173` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Enables "Continue with Google" | unset (social login disabled until set) |
| `FACEBOOK_CLIENT_ID` / `FACEBOOK_CLIENT_SECRET` | Enables "Continue with Facebook" | unset (social login disabled until set) |

Social login is optional by design: `SecurityConfig` only enables `oauth2Login` once real client credentials are present, so the app starts and works fine without them (email/password auth always works).

### A note on this build

This scaffold was written and carefully reviewed in a sandboxed environment that could reach npm (so the frontend was installed, built, and smoke-tested successfully — see below) but **could not reach Maven Central**, so the backend's `mvn compile` / `mvn test` could not be run here to confirm it builds. The code follows standard, well-worn Spring Boot 3 patterns (JPA entities, Spring Security + JWT filter, OAuth2 client login, layered controller → service → repository), but please run:

```bash
cd backend
mvn clean test
```

the first time on your machine (with normal internet access) and let me know what happens — if anything doesn't compile, share the error and I'll fix it immediately.

### API overview

| Endpoint | Method | Auth? | Purpose |
|---|---|---|---|
| `/api/auth/signup` | POST | No | Create account (client or performer) |
| `/api/auth/login` | POST | No | Email/password login → JWT |
| `/oauth2/authorization/google` \| `/facebook` | GET | No | Kick off social login (redirect) |
| `/api/performers` | GET | No | Search/browse performers |
| `/api/performers/{id}` | GET | No | Performer profile (also increments view count) |
| `/api/bookings` | POST | Yes | Client requests a booking |
| `/api/bookings/mine` | GET | Yes | Client's bookings |
| `/api/bookings/performer/{performerProfileId}` | GET | Yes | Performer's bookings |
| `/api/bookings/{id}/status` | PATCH | Yes | Performer accepts/declines/completes |
| `/api/messages` | POST | Yes | Send a message |
| `/api/messages/inbox` | GET | Yes | List conversations |
| `/api/messages/thread/{otherUserId}` | GET | Yes | One conversation |
| `/api/reviews` | POST | Yes | Leave a review (completed bookings only) |
| `/api/reviews/performer/{performerId}` | GET | No | Reviews for a performer |
| `/api/leaderboard/top-rated` | GET | No | Highest-rated performers |
| `/api/leaderboard/trending` | GET | No | Most-viewed performers |

## What's built vs. what's next

**Done:**
- Full page set: landing, search/filter, performer profile + booking request modal, login/signup (role selection + social buttons), messages (threaded chat UI), dashboard (separate client/performer views with a demo role-switcher), leaderboard (top-rated / trending tabs), how-it-works.
- Backend: JWT auth (signup/login), optional Google/Facebook OAuth2 login, performer search/profile/view-count, bookings (request → accept/decline → complete), messaging, reviews, leaderboard aggregation, MySQL schema via JPA, sample data seeding.

**Next steps to take this to a real launch:**
- Wire the frontend to the live API (`USE_LIVE_API = true` in `frontend/src/api/client.js`) once you've confirmed the backend builds.
- Add real payments (deposits) — the `Payment` entity and status model are in place, but no payment provider (Stripe/PayMongo/etc.) is integrated yet.
- Add file/media upload for performer profiles (photos, audio/video samples) — currently profiles are text + a single cover/avatar URL.
- Add a real calendar/availability system for performers (currently bookings are simple date/time requests with no conflict checking).
- Move the leaderboard from an in-memory computation to a materialized/cached view once there are enough performers for it to matter.
- Add Flyway or Liquibase migrations before this touches a production database (`ddl-auto=update` is fine for development only).
