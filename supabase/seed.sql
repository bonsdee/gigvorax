-- Gigvorax — demo seed data
--
-- Run this AFTER schema.sql. Ports the exact same sample content that used
-- to live in src/api/mockData.js, so the app looks identical the moment you
-- connect it to a real Supabase project. Dates are generated relative to
-- "now" (current_date + n / now() - interval) rather than hardcoded, so the
-- "Today" / "in N days" labels in the UI always look current — same trick
-- the old mockData.js used with dateOffset()/hoursAgo().
--
-- Safe to re-run: every insert is ON CONFLICT (id) DO NOTHING.

-- ---------------------------------------------------------------------------
-- performers
-- ---------------------------------------------------------------------------
insert into performers (id, name, category, location, lat, lng, price_from, rating, review_count, views, avatar, cover, tags, bio, verified, trending) values
  ('p1', 'Nova Ray', 'DJ', 'Manila, PH', 14.5995, 120.9842, 15000, 4.9, 132, 4821,
    'https://i.pravatar.cc/300?img=32',
    'https://images.unsplash.com/photo-1571266028243-d220c9c3b31e?w=800&q=60',
    array['Weddings', 'Corporate', 'EDM', 'House'],
    'Manila-based DJ specializing in high-energy sets for weddings, corporate events, and club nights. 8+ years of experience, full sound & lighting rig available.',
    true, true),
  ('p2', 'The Velvet Keys', 'Band', 'Cebu City, PH', 10.3157, 123.8854, 35000, 4.8, 87, 3190,
    'https://i.pravatar.cc/300?img=15',
    'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=800&q=60',
    array['Soul', 'Jazz', 'Weddings', 'Live Band'],
    '6-piece soul & jazz band bringing timeless standards and modern hits to weddings and private parties across Visayas.',
    true, true),
  ('p3', 'Lia Moreno', 'Solo Artist', 'Quezon City, PH', 14.6760, 121.0437, 8000, 5.0, 54, 2210,
    'https://i.pravatar.cc/300?img=47',
    'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=800&q=60',
    array['Acoustic', 'Pop', 'Birthdays', 'Intimate Events'],
    'Singer-songwriter with an acoustic pop repertoire, perfect for intimate gatherings, proposals, and birthday celebrations.',
    true, false),
  ('p4', 'Strings & Co.', 'String Quartet', 'Makati, PH', 14.5547, 121.0244, 25000, 4.7, 41, 1560,
    'https://i.pravatar.cc/300?img=25',
    'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&q=60',
    array['Classical', 'Weddings', 'Ceremonies'],
    'Elegant string quartet for ceremonies, receptions, and formal corporate functions. Custom arrangements available on request.',
    false, false),
  ('p5', 'DJ Kairo', 'DJ', 'Davao City, PH', 7.1907, 125.4553, 12000, 4.6, 63, 2980,
    'https://i.pravatar.cc/300?img=52',
    'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=800&q=60',
    array['Hip-Hop', 'R&B', 'Parties'],
    'High-energy hip-hop & R&B DJ for parties, brand activations, and club events across Mindanao.',
    true, true),
  ('p6', 'Sunset Collective', 'Cover Band', 'Pasig, PH', 14.5764, 121.0851, 30000, 4.5, 29, 1120,
    'https://i.pravatar.cc/300?img=60',
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=60',
    array['Covers', 'OPM', 'Rock', 'Weddings'],
    'Versatile cover band playing OPM classics, rock anthems, and current hits for weddings and corporate parties.',
    false, false)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- performer_posts (Timeline)
-- ---------------------------------------------------------------------------
insert into performer_posts (id, performer_id, type, url, duration_sec, caption, tagged_ids, likes, posted_at) values
  ('p1-post1', 'p1', 'video', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', 15,
    'Rooftop set highlight from last night''s corporate gig 🎧🔥', array[]::text[], 214, now() - interval '14 hours'),
  ('p1-post2', 'p1', 'image', 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&q=60', null,
    'Back in the booth for a Friday club night in Manila.', array[]::text[], 98, now() - interval '60 hours'),
  ('p1-post3', 'p1', 'image', 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&q=60', null,
    'Nothing beats a packed dance floor at a corporate afterparty. Great sharing the decks on this one.', array['p5'], 76, now() - interval '200 hours'),
  ('p2-post1', 'p2', 'video', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', 15,
    'Sneak peek from Saturday''s reception set 🎷', array[]::text[], 152, now() - interval '30 hours'),
  ('p2-post2', 'p2', 'image', 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800&q=60', null,
    'Live at a beautiful garden wedding in Tagaytay, sharing the stage with a wonderful string section.', array['p4'], 63, now() - interval '120 hours')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- reviews
-- ---------------------------------------------------------------------------
insert into reviews (id, performer_id, client_name, rating, text, date) values
  ('r1', 'p1', 'Jean Cruz', 5, 'Nova Ray absolutely killed it at my birthday party! Great song selection and read the crowd perfectly.', '2026-07-26'),
  ('r2', 'p1', 'Ramon Villar', 5, 'Professional, punctual, and the sound quality was amazing. Highly recommend for weddings.', '2026-06-10'),
  ('r3', 'p2', 'Carla Ibanez', 4, 'Beautiful set for our anniversary dinner. Would book again.', '2026-05-22')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- gig_postings (Gig Board)
-- ---------------------------------------------------------------------------
insert into gig_postings (id, host_name, host_avatar, title, event_type, category, date, time, location, budget_from, budget_to, description, posted_at, applicant_count) values
  ('g1', 'Rico Anzures', 'https://i.pravatar.cc/300?img=21', 'Need a high-energy DJ for a rooftop happy hour tonight', 'Corporate Event', 'DJ', current_date + 0, '19:00', 'Makati, PH', 10000, 15000, '2-hour set for a company happy hour, rooftop venue. Sound system provided, just bring your own decks/controller.', now() - interval '5 hours', 3),
  ('g2', 'Belen Ocampo', 'https://i.pravatar.cc/300?img=34', 'Emcee needed for a barangay fiesta pageant this evening', 'Community Event', 'MC/Host', current_date + 0, '18:30', 'Quezon City, PH', 5000, 8000, 'Looking for a confident, bilingual host to emcee our fiesta pageant. Script/segment list will be provided beforehand.', now() - interval '9 hours', 1),
  ('g3', 'Marco Dizon', 'https://i.pravatar.cc/300?img=44', 'Live band for a beachfront wedding reception', 'Wedding', 'Band', current_date + 1, '18:00', 'Nasugbu, Batangas, PH', 30000, 40000, 'Full band for a 3-hour reception set — mix of OPM, soul, and current hits. Stage and power available beachside.', now() - interval '20 hours', 6),
  ('g4', 'Jenna Reyes', 'https://i.pravatar.cc/300?img=9', 'Acoustic singer for an intimate engagement dinner', 'Engagement', 'Solo Artist', current_date + 3, '19:30', 'BGC, Taguig, PH', 7000, 10000, 'Small rooftop dinner for ~20 guests. Looking for soft acoustic covers during dinner, one special song for the proposal moment.', now() - interval '30 hours', 2),
  ('g5', 'Carla Ibanez', 'https://i.pravatar.cc/300?img=58', 'String quartet for a garden wedding ceremony', 'Wedding', 'String Quartet', current_date + 5, '16:00', 'Tagaytay, PH', 22000, 28000, 'Ceremony processional + recessional plus light background music for cocktail hour. Custom song requests welcome.', now() - interval '48 hours', 4),
  ('g6', 'Paolo Ventura', 'https://i.pravatar.cc/300?img=66', 'Cover band for a company 10th anniversary party', 'Corporate Event', 'Cover Band', current_date + 9, '19:00', 'Ortigas, Pasig, PH', 28000, 35000, 'OPM and rock covers, 2x45-minute sets. Ballroom venue with full backline already set up.', now() - interval '60 hours', 5),
  ('g7', 'Isabel Tan', 'https://i.pravatar.cc/300?img=3', 'Jazz ensemble for a hotel lounge relaunch night', 'Venue Opening', 'Jazz Ensemble', current_date + 15, '20:00', 'Cebu City, PH', 20000, 26000, 'Looking for a smooth jazz trio or quartet for our lounge''s relaunch night. 3-hour background + featured set.', now() - interval '96 hours', 2),
  ('g8', 'Diego Alcantara', 'https://i.pravatar.cc/300?img=12', 'Resident DJ needed for a club''s grand relaunch', 'Nightlife', 'DJ', current_date + 20, '22:00', 'Davao City, PH', 15000, 20000, 'Opening night set for our relaunch, house/EDM leaning crowd. Possible recurring resident slot for the right fit.', now() - interval '120 hours', 7)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- bookings (client_id left null — demo clients aren't real signed-up users;
-- see the "client_id is null" clause in schema.sql's bookings select policy)
-- ---------------------------------------------------------------------------
insert into bookings (id, performer_id, client_name, performer_name, event_type, date, time, venue, status, amount) values
  ('b1', 'p1', 'Andrea Santos', 'Nova Ray', 'Wedding Reception', '2026-08-14', '18:00', 'Shangri-La Boracay', 'confirmed', 18000),
  ('b2', 'p2', 'Marco Dizon', 'The Velvet Keys', 'Corporate Gala', '2026-08-02', '19:30', 'Grand Hyatt Manila', 'pending', 42000),
  ('b3', 'p1', 'Jean Cruz', 'Nova Ray', 'Birthday Party', '2026-07-25', '20:00', 'Private Residence, BGC', 'completed', 15000)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- message_threads + thread_messages (participant_a/b left null — demo
-- contacts aren't real signed-up users; with_name/with_avatar carry the
-- display info instead, see schema.sql)
-- ---------------------------------------------------------------------------
insert into message_threads (id, with_name, with_avatar, created_at) values
  ('t1', 'Andrea Santos', 'https://i.pravatar.cc/300?img=5', now() - interval '2 days'),
  ('t2', 'Marco Dizon', 'https://i.pravatar.cc/300?img=8', now() - interval '3 days')
on conflict (id) do nothing;

-- thread_messages has no natural unique key to ON CONFLICT against, so this
-- block guards re-runs manually: skip entirely if t1/t2 already have messages.
insert into thread_messages (thread_id, from_label, body, sent_at)
select * from (values
  ('t1', 'them', 'Hi! Are you available for our wedding on Aug 14?', now() - interval '2 days' - interval '5 hours'),
  ('t1', 'me', 'Yes! I have that date open. What time is the reception?', now() - interval '2 days' - interval '4 hours 45 minutes'),
  ('t1', 'them', 'Reception starts at 6pm, we''d love a soundcheck around 5.', now() - interval '2 days' - interval '4 hours 40 minutes'),
  ('t1', 'me', 'Perfect, see you at 5pm for soundcheck!', now() - interval '19 hours'),
  ('t2', 'them', 'We need a 6-piece setup for the gala, is that possible?', now() - interval '3 days' - interval '30 minutes'),
  ('t2', 'me', 'Absolutely, we can bring the full band.', now() - interval '3 days' - interval '15 minutes'),
  ('t2', 'them', 'Great. Sending over the venue floor plan shortly.', now() - interval '3 days')
) as v(thread_id, from_label, body, sent_at)
where not exists (select 1 from thread_messages where thread_id in ('t1', 't2'));
