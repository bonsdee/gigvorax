-- Gigvorax — Supabase schema
--
-- Run this once in your project's SQL editor (or via the Supabase CLI) before
-- running seed.sql. Safe to re-run: everything is guarded with
-- IF NOT EXISTS / OR REPLACE / drop-and-recreate for policies.
--
-- Design notes:
--   * `performers`, `gig_postings`, `performer_posts`, `reviews`, `bookings`
--     and `message_threads` keep the same text ids the mock data already used
--     (e.g. 'p1', 'g1') so seeding is a straight port of src/api/mockData.js
--     and the frontend's existing id-based routing (/performers/:id) needs no
--     changes.
--   * `profiles` is the one table that MUST use uuid, because its id is a
--     foreign key into Supabase's built-in auth.users table.
--   * Demo/seed performers and gigs are not owned by any real signed-up user
--     (profile_id / poster_id are left null for them) — they're just browsable
--     demo content. A real user's own performer listing or gig posting will
--     have profile_id / poster_id set to their auth uid.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- profiles: one row per signed-up user, created automatically on signup by
-- the handle_new_user trigger below. Holds the app-specific fields that don't
-- belong on Supabase's built-in auth.users table.
-- ---------------------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default 'New user',
  email text,
  role text not null default 'client' check (role in ('client', 'performer')),
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

drop policy if exists "profiles are viewable by everyone" on profiles;
create policy "profiles are viewable by everyone" on profiles
  for select using (true);

drop policy if exists "users can update their own profile" on profiles;
create policy "users can update their own profile" on profiles
  for update using (auth.uid() = id);

-- Auto-create a profile row whenever someone signs up. name/role are read
-- from the metadata passed to supabase.auth.signUp() (see AuthContext.jsx).
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'role', 'client')
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ---------------------------------------------------------------------------
-- performers: the browsable talent directory.
-- ---------------------------------------------------------------------------
create table if not exists performers (
  id text primary key,
  profile_id uuid references profiles (id) on delete set null,
  name text not null,
  category text not null,
  location text not null,
  lat double precision,
  lng double precision,
  price_from integer not null default 0,
  rating numeric(2, 1) not null default 0,
  review_count integer not null default 0,
  views integer not null default 0,
  avatar text,
  cover text,
  tags text[] not null default '{}',
  bio text,
  verified boolean not null default false,
  trending boolean not null default false,
  created_at timestamptz not null default now()
);

alter table performers enable row level security;

drop policy if exists "performers are viewable by everyone" on performers;
create policy "performers are viewable by everyone" on performers
  for select using (true);

drop policy if exists "owners can insert their own performer listing" on performers;
create policy "owners can insert their own performer listing" on performers
  for insert with check (auth.uid() = profile_id);

drop policy if exists "owners can update their own performer listing" on performers;
create policy "owners can update their own performer listing" on performers
  for update using (auth.uid() = profile_id);

-- ---------------------------------------------------------------------------
-- performer_posts: the Timeline feature (photos/short clips a performer posts).
-- ---------------------------------------------------------------------------
create table if not exists performer_posts (
  id text primary key,
  performer_id text not null references performers (id) on delete cascade,
  type text not null check (type in ('image', 'video')),
  url text not null,
  duration_sec integer,
  caption text,
  tagged_ids text[] not null default '{}',
  likes integer not null default 0,
  posted_at timestamptz not null default now()
);

alter table performer_posts enable row level security;

drop policy if exists "performer posts are viewable by everyone" on performer_posts;
create policy "performer posts are viewable by everyone" on performer_posts
  for select using (true);

drop policy if exists "owners can post to their own timeline" on performer_posts;
create policy "owners can post to their own timeline" on performer_posts
  for insert with check (
    auth.uid() in (select profile_id from performers where id = performer_id)
  );

drop policy if exists "owners can delete their own posts" on performer_posts;
create policy "owners can delete their own posts" on performer_posts
  for delete using (
    auth.uid() in (select profile_id from performers where id = performer_id)
  );

-- ---------------------------------------------------------------------------
-- follows: powers the Newsfeed (src/pages/Newsfeed.jsx) — a signed-in user
-- follows a *performer listing* (not a generic profile-to-profile follow),
-- since performer_posts is the only content anyone actually creates today.
-- The feed is just performer_posts filtered to performer_ids this user
-- follows, ordered newest-first.
-- ---------------------------------------------------------------------------
create table if not exists follows (
  follower_id uuid not null references profiles (id) on delete cascade,
  performer_id text not null references performers (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, performer_id)
);

alter table follows enable row level security;

drop policy if exists "follows are viewable by everyone" on follows;
create policy "follows are viewable by everyone" on follows
  for select using (true);

drop policy if exists "signed in users can follow a performer" on follows;
create policy "signed in users can follow a performer" on follows
  for insert with check (auth.uid() = follower_id);

drop policy if exists "signed in users can unfollow a performer" on follows;
create policy "signed in users can unfollow a performer" on follows
  for delete using (auth.uid() = follower_id);

-- ---------------------------------------------------------------------------
-- saved_performers: powers the "Saved performers" bookmark (Dashboard stat +
-- /saved page). Same shape as `follows` above, but a private bookmark list
-- rather than something that drives a public feed — unlike follows, select
-- is scoped to the owner only, since there's no reason anyone else should
-- see what you've bookmarked.
-- ---------------------------------------------------------------------------
create table if not exists saved_performers (
  user_id uuid not null references profiles (id) on delete cascade,
  performer_id text not null references performers (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, performer_id)
);

alter table saved_performers enable row level security;

drop policy if exists "users can view their own saved performers" on saved_performers;
create policy "users can view their own saved performers" on saved_performers
  for select using (auth.uid() = user_id);

drop policy if exists "users can save a performer" on saved_performers;
create policy "users can save a performer" on saved_performers
  for insert with check (auth.uid() = user_id);

drop policy if exists "users can unsave a performer" on saved_performers;
create policy "users can unsave a performer" on saved_performers
  for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- reviews
-- ---------------------------------------------------------------------------
create table if not exists reviews (
  id text primary key,
  performer_id text not null references performers (id) on delete cascade,
  client_name text not null,
  rating integer not null check (rating between 1 and 5),
  text text,
  date date not null default current_date
);

-- Added after the initial release, so this is an ALTER (not part of the
-- CREATE TABLE above) to stay safe to re-run against a project that already
-- has a reviews table from before this column existed. Nullable + "on delete
-- set null" so old demo/seed reviews (no real signed-up author) keep working
-- exactly like the unclaimed gig_postings/bookings rows elsewhere in this
-- schema — client_name stays as their display fallback. A later pass can
-- prefer a live-joined profiles(name) the same way mapGigPosting/mapBooking
-- already do (tracked separately, not done here).
alter table reviews add column if not exists client_id uuid references profiles (id) on delete set null;

-- One review per signed-in client per performer. NULLs (unclaimed seed
-- reviews) are never considered equal to each other by Postgres, so this
-- doesn't block multiple seed rows with no client_id. Postgres has no
-- "ADD CONSTRAINT IF NOT EXISTS", hence the existence check.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'reviews_performer_id_client_id_key') then
    alter table reviews add constraint reviews_performer_id_client_id_key unique (performer_id, client_id);
  end if;
end $$;

alter table reviews enable row level security;

drop policy if exists "reviews are viewable by everyone" on reviews;
create policy "reviews are viewable by everyone" on reviews
  for select using (true);

-- Was just `auth.role() = 'authenticated'`, which let a signed-in user insert
-- a review row under *anyone else's* client_name/client_id. Tightened to
-- match the same auth.uid() = <owner column> pattern used by every other
-- insert policy in this file (gig_postings, bookings, saved_performers, ...).
drop policy if exists "signed in users can leave a review" on reviews;
create policy "signed in users can leave a review" on reviews
  for insert with check (auth.uid() = client_id);

-- Keeps performers.rating / performers.review_count (shown everywhere —
-- profile header, PerformerCard, Search sort, Leaderboard) in sync with the
-- reviews actually on file, the same way increment_gig_applicant_count keeps
-- gig_postings.applicant_count in sync. Without this, "leaving a review"
-- would be exactly the kind of fake/decorative-stat bug already fixed for
-- Saved performers and Conversations — a review that's stored but never
-- moves the number anyone actually sees.
create or replace function refresh_performer_rating()
returns trigger as $$
begin
  update performers
  -- performers.rating is numeric(2,1) — round to the same 1 decimal place
  -- it's actually stored at, rather than relying on Postgres's implicit
  -- (but easy to overlook) rounding on assignment to do it for us.
  set rating = coalesce((select round(avg(rating), 1) from reviews where performer_id = new.performer_id), 0),
      review_count = (select count(*) from reviews where performer_id = new.performer_id)
  where id = new.performer_id;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists reviews_after_insert on reviews;
create trigger reviews_after_insert
  after insert on reviews
  for each row execute function refresh_performer_rating();

-- ---------------------------------------------------------------------------
-- gig_postings: the Gig Board feature.
-- ---------------------------------------------------------------------------
create table if not exists gig_postings (
  id text primary key,
  poster_id uuid references profiles (id) on delete set null,
  host_name text not null,
  host_avatar text,
  title text not null,
  event_type text,
  category text not null,
  date date not null,
  time text,
  location text not null,
  budget_from integer not null default 0,
  budget_to integer not null default 0,
  description text,
  posted_at timestamptz not null default now(),
  applicant_count integer not null default 0
);

alter table gig_postings enable row level security;

drop policy if exists "gig postings are viewable by everyone" on gig_postings;
create policy "gig postings are viewable by everyone" on gig_postings
  for select using (true);

drop policy if exists "signed in users can post a gig" on gig_postings;
create policy "signed in users can post a gig" on gig_postings
  for insert with check (auth.uid() = poster_id);

drop policy if exists "posters can update their own gig" on gig_postings;
create policy "posters can update their own gig" on gig_postings
  for update using (auth.uid() = poster_id);

drop policy if exists "posters can delete their own gig" on gig_postings;
create policy "posters can delete their own gig" on gig_postings
  for delete using (auth.uid() = poster_id);

-- ---------------------------------------------------------------------------
-- gig_applications: which signed-in user applied to which gig.
-- ---------------------------------------------------------------------------
create table if not exists gig_applications (
  id uuid primary key default gen_random_uuid(),
  gig_id text not null references gig_postings (id) on delete cascade,
  applicant_id uuid not null references profiles (id) on delete cascade,
  applied_at timestamptz not null default now(),
  unique (gig_id, applicant_id)
);

alter table gig_applications enable row level security;

drop policy if exists "applicants can view their own applications" on gig_applications;
create policy "applicants can view their own applications" on gig_applications
  for select using (
    auth.uid() = applicant_id
    or auth.uid() in (select poster_id from gig_postings where id = gig_id)
  );

drop policy if exists "signed in users can apply to a gig" on gig_applications;
create policy "signed in users can apply to a gig" on gig_applications
  for insert with check (auth.uid() = applicant_id);

-- Atomically bumps a gig's applicant_count. Called from
-- src/api/queries.js#applyToGig right after inserting the gig_applications
-- row, so concurrent applicants can't race each other into an undercount the
-- way a plain read-then-write from the client could.
create or replace function increment_gig_applicant_count(gig_id_input text)
returns void as $$
  update gig_postings set applicant_count = applicant_count + 1 where id = gig_id_input;
$$ language sql security definer set search_path = public;

grant execute on function increment_gig_applicant_count(text) to authenticated;

-- ---------------------------------------------------------------------------
-- bookings
-- ---------------------------------------------------------------------------
create table if not exists bookings (
  id text primary key,
  performer_id text references performers (id) on delete cascade,
  client_id uuid references profiles (id) on delete set null,
  client_name text,
  performer_name text,
  event_type text,
  date date,
  time text,
  venue text,
  status text not null default 'pending' check (status in ('confirmed', 'pending', 'completed', 'declined')),
  amount integer not null default 0
);

alter table bookings enable row level security;

-- "client_id is null" also covers unclaimed demo/seed bookings (client_name
-- is a demo person, not a real signed-up user) — any signed-in user can
-- browse those in the Dashboard, same as the old mock-data behavior.
drop policy if exists "participants can view their own bookings" on bookings;
create policy "participants can view their own bookings" on bookings
  for select using (
    auth.uid() = client_id
    or auth.uid() in (select profile_id from performers where id = performer_id)
    or client_id is null
  );

drop policy if exists "signed in users can create a booking request" on bookings;
create policy "signed in users can create a booking request" on bookings
  for insert with check (auth.uid() = client_id);

-- Lets a performer accept/decline a request sent to their own listing (the
-- Dashboard's Accept/Decline buttons — see src/api/queries.js#updateBookingStatus).
drop policy if exists "performers can update their own bookings" on bookings;
create policy "performers can update their own bookings" on bookings
  for update using (auth.uid() in (select profile_id from performers where id = performer_id));

-- ---------------------------------------------------------------------------
-- message_threads / thread_messages
-- ---------------------------------------------------------------------------
create table if not exists message_threads (
  id text primary key,
  participant_a uuid references profiles (id) on delete cascade,
  participant_b uuid references profiles (id) on delete cascade,
  -- Demo/seed threads aren't tied to a second real signed-up user, so the
  -- "who am I talking to" display info for that side lives here instead of
  -- only on a profiles row. Real threads created between two signed-up users
  -- can leave these null and join through participant_b -> profiles instead.
  with_name text,
  with_avatar text,
  created_at timestamptz not null default now()
);

alter table message_threads enable row level security;

-- "participant_a/b is null" also covers unclaimed demo/seed threads (the
-- "them" side is a demo contact, not a real signed-up user) — visible to any
-- signed-in user browsing the Messages page, same as the old mock behavior.
drop policy if exists "participants can view their own threads" on message_threads;
create policy "participants can view their own threads" on message_threads
  for select using (
    auth.uid() in (participant_a, participant_b)
    or (participant_a is null and participant_b is null)
  );

create table if not exists thread_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id text not null references message_threads (id) on delete cascade,
  sender_id uuid references profiles (id) on delete set null,
  from_label text not null default 'me' check (from_label in ('me', 'them')),
  body text not null,
  sent_at timestamptz not null default now()
);

alter table thread_messages enable row level security;

drop policy if exists "participants can view their own thread messages" on thread_messages;
create policy "participants can view their own thread messages" on thread_messages
  for select using (
    auth.uid() in (
      select participant_a from message_threads where id = thread_id
      union
      select participant_b from message_threads where id = thread_id
    )
    or exists (
      select 1 from message_threads mt
      where mt.id = thread_id and mt.participant_a is null and mt.participant_b is null
    )
  );

-- Signed-in users can reply within their own thread, or within an unclaimed
-- demo thread (same "browsable without a second real account" convenience as
-- the select policy above).
drop policy if exists "participants can send a message" on thread_messages;
create policy "participants can send a message" on thread_messages
  for insert with check (
    auth.uid() in (
      select participant_a from message_threads where id = thread_id
      union
      select participant_b from message_threads where id = thread_id
    )
    or exists (
      select 1 from message_threads mt
      where mt.id = thread_id and mt.participant_a is null and mt.participant_b is null
    )
  );

-- ---------------------------------------------------------------------------
-- Storage: the "media" bucket backs every image/video upload in the app —
-- performer avatar/cover, account avatar, and timeline posts (see
-- frontend/src/api/storage.js#uploadMedia). Public so an uploaded file's URL
-- just works in an <img>/<video> tag with no auth needed to view it; write
-- access is still locked down below so a signed-in user can only write
-- inside their own `${auth.uid()}/...` folder.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 62914560, array['image/*', 'video/*'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media is publicly readable" on storage.objects;
create policy "media is publicly readable" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "users can upload into their own media folder" on storage.objects;
create policy "users can upload into their own media folder" on storage.objects
  for insert with check (
    bucket_id = 'media' and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "users can update their own media" on storage.objects;
create policy "users can update their own media" on storage.objects
  for update using (
    bucket_id = 'media' and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "users can delete their own media" on storage.objects;
create policy "users can delete their own media" on storage.objects
  for delete using (
    bucket_id = 'media' and auth.uid()::text = (storage.foldername(name))[1]
  );
