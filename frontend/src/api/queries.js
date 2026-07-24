// Central data-access layer. Every page/component should go through here
// instead of importing src/api/mockData.js directly.
//
// Each function below returns the exact same shape (camelCase, same field
// names) whether it's backed by a live Supabase project or by the bundled
// mock data — callers never need to branch on USE_SUPABASE themselves. When
// no Supabase project is connected yet (see src/api/supabaseClient.js), every
// function resolves with the equivalent mock data wrapped in a Promise, so
// the app is fully clickable out of the box and every call site can just
// `await` these regardless of mode.
import { supabase, USE_SUPABASE } from './supabaseClient'
import * as mock from './mockData'

// ---------------------------------------------------------------------------
// Mappers: DB row (snake_case) -> app shape (camelCase matching mockData.js)
// ---------------------------------------------------------------------------
function mapPerformer(row) {
  return {
    id: row.id,
    profileId: row.profile_id ?? null,
    name: row.name,
    category: row.category,
    location: row.location,
    lat: row.lat,
    lng: row.lng,
    priceFrom: row.price_from,
    rating: Number(row.rating),
    reviewCount: row.review_count,
    views: row.views,
    avatar: row.avatar,
    cover: row.cover,
    tags: row.tags ?? [],
    bio: row.bio,
    verified: row.verified,
    trending: row.trending,
  }
}

function mapReview(row) {
  return {
    id: row.id,
    performerId: row.performer_id,
    // clientId isn't shown anywhere — it's here so the profile page can tell
    // "have I already reviewed this performer" apart without a second query.
    clientId: row.client_id ?? null,
    clientName: row.client_name,
    rating: row.rating,
    text: row.text,
    date: row.date,
  }
}

function mapGigPosting(row, currentUserId) {
  // Prefer the poster's LIVE profile name/avatar (joined via poster_id —
  // see the `profiles(...)` embed in getGigPostings/createGigPosting/
  // updateGigPosting below) over host_name/host_avatar, which are just a
  // one-time copy taken when the gig was first posted. Otherwise changing
  // your name/photo later never shows up on gigs you already posted.
  // Unclaimed demo postings have no poster_id to join through, so they fall
  // back to the snapshot columns, same as before.
  const liveProfile = row.profiles
  return {
    id: row.id,
    hostName: liveProfile?.name ?? row.host_name,
    hostAvatar: liveProfile?.avatar_url ?? row.host_avatar,
    title: row.title,
    eventType: row.event_type,
    category: row.category,
    date: row.date,
    time: row.time,
    location: row.location,
    budgetFrom: row.budget_from,
    budgetTo: row.budget_to,
    description: row.description,
    postedAt: row.posted_at,
    applicantCount: row.applicant_count,
    mine: currentUserId ? row.poster_id === currentUserId : false,
  }
}

function mapBooking(row) {
  // Same live-vs-snapshot preference as mapGigPosting above — prefer the
  // client's/performer's current profile name (joined via client_id /
  // performer_id in getBookings below) over client_name/performer_name,
  // which are just a one-time copy taken when the booking was created.
  // Unclaimed demo bookings have no client_id to join through, so they fall
  // back to the snapshot, same as before.
  return {
    id: row.id,
    performerId: row.performer_id,
    performerName: row.performers?.name ?? row.performer_name,
    clientName: row.profiles?.name ?? row.client_name,
    eventType: row.event_type,
    date: row.date,
    time: row.time,
    venue: row.venue,
    status: row.status,
    amount: row.amount,
  }
}

function mapPost(row) {
  return {
    id: row.id,
    type: row.type,
    url: row.url,
    durationSec: row.duration_sec,
    caption: row.caption,
    taggedIds: row.tagged_ids ?? [],
    likes: row.likes,
    postedAt: row.posted_at,
  }
}

function mapThread(threadRow, messageRows) {
  const history = messageRows.map((m) => ({ from: m.from_label, text: m.body, at: m.sent_at }))
  const last = history[history.length - 1]
  return {
    threadId: threadRow.id,
    withName: threadRow.with_name,
    withAvatar: threadRow.with_avatar,
    lastMessage: last?.text ?? '',
    lastAt: last?.at ?? threadRow.created_at,
    unread: 0, // read-tracking isn't modeled yet — see supabase/README.md
    history,
  }
}

function assertNoError(error) {
  if (error) throw error
}

// ---------------------------------------------------------------------------
// Categories — a fixed taxonomy, not user data, so it stays a plain constant
// (mirrors mockData.js) instead of a table.
// ---------------------------------------------------------------------------
export const categories = mock.categories

// ---------------------------------------------------------------------------
// Performers
// ---------------------------------------------------------------------------
export async function getPerformers() {
  if (!USE_SUPABASE) return mock.performers
  const { data, error } = await supabase.from('performers').select('*').order('rating', { ascending: false })
  assertNoError(error)
  return data.map(mapPerformer)
}

export async function getPerformerById(id) {
  if (!USE_SUPABASE) return mock.performers.find((p) => p.id === id) ?? null
  const { data, error } = await supabase.from('performers').select('*').eq('id', id).maybeSingle()
  assertNoError(error)
  return data ? mapPerformer(data) : null
}

export async function getReviewsForPerformer(performerId) {
  if (!USE_SUPABASE) return mock.reviews.filter((r) => r.performerId === performerId)
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('performer_id', performerId)
    .order('date', { ascending: false })
  assertNoError(error)
  return data.map(mapReview)
}

// Backs the "Write a review" form on PerformerProfile.jsx. RLS (see
// schema.sql) requires auth.uid() = client_id, and a unique (performer_id,
// client_id) constraint means a second insert from the same client for the
// same performer fails — the page checks reviews.some(r => r.clientId ===
// user.id) beforehand so that shows up as a disabled/hidden form, not a
// surprise error. A database trigger (refresh_performer_rating) recomputes
// performers.rating/review_count right after this insert, so the .select()
// below isn't what updates those — PerformerProfile.jsx also nudges its own
// local copy so the number on screen moves immediately instead of waiting
// for a reload.
export async function createReview(performerId, { rating, text }, user) {
  if (!USE_SUPABASE) return null
  const { data, error } = await supabase
    .from('reviews')
    .insert({
      id: `r-${crypto.randomUUID()}`,
      performer_id: performerId,
      client_id: user.id,
      client_name: user.name,
      rating,
      text,
    })
    .select()
    .single()
  assertNoError(error)
  return mapReview(data)
}

export async function getLeaderboard() {
  const performers = await getPerformers()
  return {
    topRated: [...performers].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount).slice(0, 5),
    trending: [...performers].filter((p) => p.trending).sort((a, b) => b.views - a.views),
  }
}

// The signed-in user's OWN performer listing, if they've created one (via
// createPerformerProfile below) — distinct from getPerformerById, which looks
// up any performer by row id. Returns null if this user hasn't set one up
// yet; Dashboard.jsx uses that to show an onboarding form instead.
export async function getMyPerformerProfile(userId) {
  if (!USE_SUPABASE || !userId) return null
  const { data, error } = await supabase.from('performers').select('*').eq('profile_id', userId).maybeSingle()
  assertNoError(error)
  return data ? mapPerformer(data) : null
}

// form: { name, category, location, priceFrom, bio, tags (array), avatar, cover }
// Creates the signed-in user's own performer listing so they actually show up
// in Search/Gig Board/Leaderboard as themselves, instead of only ever seeing
// the demo "Nova Ray" stand-in on their Dashboard.
export async function createPerformerProfile(form, user) {
  if (!USE_SUPABASE || !user) return null
  const { data, error } = await supabase
    .from('performers')
    .insert({
      id: `p-${crypto.randomUUID()}`,
      profile_id: user.id,
      name: form.name,
      category: form.category,
      location: form.location,
      price_from: form.priceFrom,
      bio: form.bio,
      tags: form.tags,
      avatar: form.avatar,
      cover: form.cover,
    })
    .select()
    .single()
  assertNoError(error)
  return mapPerformer(data)
}

// form: same shape as createPerformerProfile above. Backs
// EditPerformerProfileModal.jsx — lets a performer edit the listing they
// already created instead of it being permanent after onboarding. RLS
// (see "owners can update their own performer listing" in schema.sql)
// already scopes this to auth.uid() = profile_id.
export async function updatePerformerProfile(performerId, form) {
  if (!USE_SUPABASE) return null
  const { data, error } = await supabase
    .from('performers')
    .update({
      name: form.name,
      category: form.category,
      location: form.location,
      price_from: form.priceFrom,
      bio: form.bio,
      tags: form.tags,
      avatar: form.avatar,
      cover: form.cover,
    })
    .eq('id', performerId)
    .select()
    .single()
  assertNoError(error)
  return mapPerformer(data)
}

// ---------------------------------------------------------------------------
// Gig Board
// ---------------------------------------------------------------------------
export async function getGigPostings(currentUserId) {
  if (!USE_SUPABASE) return mock.gigPostings
  // The `profiles(...)` embed joins through poster_id so mapGigPosting can
  // show each host's current name/avatar instead of the frozen snapshot —
  // see the comment on mapGigPosting above.
  const { data, error } = await supabase
    .from('gig_postings')
    .select('*, profiles(name, avatar_url)')
    .order('posted_at', { ascending: false })
  assertNoError(error)
  return data.map((row) => mapGigPosting(row, currentUserId))
}

// form: { title, eventType, category, date, time, location, budgetFrom, budgetTo, description, hostName, hostAvatar }
export async function createGigPosting(form, user) {
  if (!USE_SUPABASE) {
    // Caller (GigBoard.jsx) builds the full local-only posting object itself
    // in mock mode, same as before this integration — nothing to do here.
    return null
  }
  const { data, error } = await supabase
    .from('gig_postings')
    .insert({
      id: `g-${crypto.randomUUID()}`,
      poster_id: user?.id ?? null,
      host_name: form.hostName,
      host_avatar: form.hostAvatar,
      title: form.title,
      event_type: form.eventType,
      category: form.category,
      date: form.date,
      time: form.time,
      location: form.location,
      budget_from: form.budgetFrom,
      budget_to: form.budgetTo,
      description: form.description,
    })
    .select('*, profiles(name, avatar_url)')
    .single()
  assertNoError(error)
  return mapGigPosting(data, user?.id)
}

// form: same shape as createGigPosting above. Backs the "Edit" button on a
// gig you posted (GigCard.jsx, via GigBoard.jsx's PostGigModal edit mode).
// RLS ("posters can update their own gig" in schema.sql) already scopes
// this to auth.uid() = poster_id.
export async function updateGigPosting(gigId, form, currentUserId) {
  if (!USE_SUPABASE) return null
  const { data, error } = await supabase
    .from('gig_postings')
    .update({
      title: form.title,
      event_type: form.eventType,
      category: form.category,
      date: form.date,
      time: form.time,
      location: form.location,
      budget_from: form.budgetFrom,
      budget_to: form.budgetTo,
      description: form.description,
    })
    .eq('id', gigId)
    .select('*, profiles(name, avatar_url)')
    .single()
  assertNoError(error)
  return mapGigPosting(data, currentUserId)
}

// Backs the "Delete" button on a gig you posted. Needs its own RLS policy
// beyond the update one above — see "posters can delete their own gig" in
// schema.sql. gig_applications rows for this gig cascade-delete along with
// it (see the gig_id foreign key's ON DELETE CASCADE).
export async function deleteGigPosting(gigId) {
  if (!USE_SUPABASE) return
  const { error } = await supabase.from('gig_postings').delete().eq('id', gigId)
  assertNoError(error)
}

// Records the application and bumps applicant_count. Requires a signed-in
// user when Supabase is connected (RLS requires auth.uid() = applicant_id) —
// ApplyGigModal already shows a "you'll need to log in" notice for logged-out
// visitors in that case.
export async function applyToGig(gigId, user) {
  if (!USE_SUPABASE || !user) return
  const { error: applyError } = await supabase
    .from('gig_applications')
    .insert({ gig_id: gigId, applicant_id: user.id })
  // Ignore duplicate-application conflicts (unique constraint) — treat as
  // already applied rather than surfacing an error to the UI.
  if (applyError && applyError.code !== '23505') throw applyError
  const { error: bumpError } = await supabase.rpc('increment_gig_applicant_count', { gig_id_input: gigId })
  if (bumpError) {
    // Fallback if the helper function below hasn't been created — best
    // effort read-then-write instead of failing the application outright.
    const { data: gig } = await supabase.from('gig_postings').select('applicant_count').eq('id', gigId).single()
    if (gig) {
      await supabase
        .from('gig_postings')
        .update({ applicant_count: (gig.applicant_count ?? 0) + 1 })
        .eq('id', gigId)
    }
  }
}

export async function getAppliedGigIds(user) {
  if (!USE_SUPABASE || !user) return []
  const { data, error } = await supabase.from('gig_applications').select('gig_id').eq('applicant_id', user.id)
  assertNoError(error)
  return data.map((row) => row.gig_id)
}

// ---------------------------------------------------------------------------
// Bookings
// ---------------------------------------------------------------------------
export async function getBookings() {
  if (!USE_SUPABASE) return mock.bookings
  // RLS already scopes this to the signed-in user's own bookings (as a
  // client or as the performer) plus unclaimed demo rows — see
  // supabase/schema.sql. The `profiles(name)` / `performers(name)` embeds
  // join through client_id / performer_id so mapBooking can show each
  // side's current name instead of the frozen client_name/performer_name
  // snapshot — see the comment on mapBooking above.
  const { data, error } = await supabase
    .from('bookings')
    .select('*, profiles(name), performers(name)')
    .order('date', { ascending: false })
  assertNoError(error)
  return data.map(mapBooking)
}

// form: { eventType, date, time, venue, notes }. `notes` isn't stored yet —
// there's no column for it (mockData's bookings never had one either); it's
// accepted here so BookingModal.jsx doesn't need to special-case Supabase vs
// mock mode when building its submit payload.
export async function createBooking(form, performer, user) {
  if (!USE_SUPABASE) return null
  const { error } = await supabase.from('bookings').insert({
    id: `b-${crypto.randomUUID()}`,
    performer_id: performer.id,
    performer_name: performer.name,
    client_id: user?.id ?? null,
    client_name: user?.name ?? 'Guest',
    event_type: form.eventType,
    date: form.date,
    time: form.time,
    venue: form.venue,
    status: 'pending',
    amount: 0,
  })
  assertNoError(error)
}

// Backs the Accept/Decline buttons on the Dashboard's performer view. RLS
// only allows this when the signed-in user owns the performer listing the
// booking was made against (see the "performers can update their own
// bookings" policy in supabase/schema.sql).
export async function updateBookingStatus(bookingId, status) {
  if (!USE_SUPABASE) return
  const { error } = await supabase.from('bookings').update({ status }).eq('id', bookingId)
  assertNoError(error)
}

// ---------------------------------------------------------------------------
// Timeline posts
// ---------------------------------------------------------------------------
export async function getTimelinePosts(performerId) {
  if (!USE_SUPABASE) {
    const performer = mock.performers.find((p) => p.id === performerId)
    return performer?.posts ?? []
  }
  const { data, error } = await supabase
    .from('performer_posts')
    .select('*')
    .eq('performer_id', performerId)
    .order('posted_at', { ascending: false })
  assertNoError(error)
  return data.map(mapPost)
}

// post: { id, type, url, durationSec, caption, taggedIds, likes, postedAt }
// url is already a real Supabase Storage public URL by this point (uploaded
// by PostComposer.jsx via src/api/storage.js#uploadMedia before this runs) —
// this just persists the metadata row alongside it.
export async function addTimelinePost(performerId, post) {
  if (!USE_SUPABASE) return post
  const { data, error } = await supabase
    .from('performer_posts')
    .insert({
      id: post.id,
      performer_id: performerId,
      type: post.type,
      url: post.url,
      duration_sec: post.durationSec,
      caption: post.caption,
      tagged_ids: post.taggedIds,
      likes: post.likes,
      posted_at: post.postedAt,
    })
    .select()
    .single()
  assertNoError(error)
  return mapPost(data)
}

export async function removeTimelinePost(postId) {
  if (!USE_SUPABASE) return
  const { error } = await supabase.from('performer_posts').delete().eq('id', postId)
  assertNoError(error)
}

// ---------------------------------------------------------------------------
// Follows — powers the Newsfeed. Mock mode has no server-side follow graph
// (see FollowContext.jsx, which keeps its own list in localStorage instead),
// so every function here is a no-op unless USE_SUPABASE is true.
// ---------------------------------------------------------------------------
export async function getFollowedPerformerIds(userId) {
  if (!USE_SUPABASE || !userId) return []
  const { data, error } = await supabase.from('follows').select('performer_id').eq('follower_id', userId)
  assertNoError(error)
  return data.map((row) => row.performer_id)
}

export async function followPerformer(userId, performerId) {
  if (!USE_SUPABASE || !userId) return
  const { error } = await supabase.from('follows').insert({ follower_id: userId, performer_id: performerId })
  // Ignore "already following" conflicts (primary key) instead of surfacing an error.
  if (error && error.code !== '23505') throw error
}

export async function unfollowPerformer(userId, performerId) {
  if (!USE_SUPABASE || !userId) return
  const { error } = await supabase.from('follows').delete().eq('follower_id', userId).eq('performer_id', performerId)
  assertNoError(error)
}

// ---------------------------------------------------------------------------
// Saved performers — powers the "Saved performers" bookmark (Dashboard stat +
// /saved page). Mock mode has no server-side saved list (see
// SavedContext.jsx, which keeps its own list in localStorage instead), so
// every function here is a no-op unless USE_SUPABASE is true — same
// convention as the follows functions above.
// ---------------------------------------------------------------------------
export async function getSavedPerformerIds(userId) {
  if (!USE_SUPABASE || !userId) return []
  const { data, error } = await supabase.from('saved_performers').select('performer_id').eq('user_id', userId)
  assertNoError(error)
  return data.map((row) => row.performer_id)
}

export async function savePerformer(userId, performerId) {
  if (!USE_SUPABASE || !userId) return
  const { error } = await supabase.from('saved_performers').insert({ user_id: userId, performer_id: performerId })
  // Ignore "already saved" conflicts (primary key) instead of surfacing an error.
  if (error && error.code !== '23505') throw error
}

export async function unsavePerformer(userId, performerId) {
  if (!USE_SUPABASE || !userId) return
  const { error } = await supabase.from('saved_performers').delete().eq('user_id', userId).eq('performer_id', performerId)
  assertNoError(error)
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------
export async function getMessageThreads() {
  if (!USE_SUPABASE) return mock.messages
  const { data: threads, error: threadsError } = await supabase
    .from('message_threads')
    .select('*')
    .order('created_at', { ascending: false })
  assertNoError(threadsError)
  const { data: allMessages, error: messagesError } = await supabase
    .from('thread_messages')
    .select('*')
    .order('sent_at', { ascending: true })
  assertNoError(messagesError)
  return threads.map((t) => mapThread(t, allMessages.filter((m) => m.thread_id === t.id)))
}

// Backs the "Message" button on a performer's profile (PerformerProfile.jsx)
// — finds the existing conversation between you and this performer's owner
// if one exists, or starts a fresh one, so clicking it actually lands you on
// a real conversation instead of dropping you on an empty Messages page.
// Demo/unclaimed performers (performer.profileId is null) still get a usable
// thread — participant_b just stays null, same "browsable demo content"
// convention as bookings/other threads (see schema.sql) — matched back up by
// with_name since there's no owner id to key off of.
export async function getOrCreateThreadWithPerformer(performer, user) {
  if (!USE_SUPABASE) {
    return {
      threadId: `local-${performer.id}`,
      withName: performer.name,
      withAvatar: performer.avatar,
      lastMessage: '',
      lastAt: new Date().toISOString(),
      unread: 0,
      history: [],
    }
  }

  const otherId = performer.profileId
  const base = supabase.from('message_threads').select('*')
  const { data: candidates, error: findError } = otherId
    ? await base.or(
        `and(participant_a.eq.${user.id},participant_b.eq.${otherId}),and(participant_a.eq.${otherId},participant_b.eq.${user.id})`
      )
    : await base.eq('participant_a', user.id).is('participant_b', null)
  assertNoError(findError)

  const existing = otherId ? candidates[0] : candidates.find((t) => t.with_name === performer.name)

  if (existing) {
    const { data: messages, error: messagesError } = await supabase
      .from('thread_messages')
      .select('*')
      .eq('thread_id', existing.id)
      .order('sent_at', { ascending: true })
    assertNoError(messagesError)
    return mapThread(existing, messages)
  }

  const id = `t-${Date.now()}-${Math.random().toString(36).slice(2)}`
  const { data: created, error: createError } = await supabase
    .from('message_threads')
    .insert({
      id,
      participant_a: user.id,
      participant_b: otherId ?? null,
      with_name: performer.name,
      with_avatar: performer.avatar,
    })
    .select()
    .single()
  assertNoError(createError)
  return mapThread(created, [])
}

export async function sendMessage(threadId, body, user) {
  if (!USE_SUPABASE) return
  const { error } = await supabase
    .from('thread_messages')
    .insert({ thread_id: threadId, sender_id: user?.id ?? null, from_label: 'me', body })
  assertNoError(error)
}
