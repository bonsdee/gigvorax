import { createClient } from '@supabase/supabase-js'

// Same fallback philosophy as USE_LIVE_API in ./client.js: the app should stay
// fully clickable with demo data even when nobody has set up a real backend
// yet. If the env vars are missing (e.g. someone just cloned the repo without
// copying .env.example -> .env), we don't crash — supabase stays null and
// USE_SUPABASE stays false, so src/api/queries.js falls back to mockData.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const isConfigured = Boolean(supabaseUrl && supabaseAnonKey)

if (!isConfigured) {
  console.warn(
    '[supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set. ' +
      'Falling back to mock data — see supabase/README.md to connect a real project.'
  )
}

export const supabase = isConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null

// Flip on automatically once the env vars above are set. Mirrors the
// USE_LIVE_API pattern in ./client.js — flows check this instead of importing
// supabase directly, so every call site has one clear on/off switch.
export const USE_SUPABASE = isConfigured
