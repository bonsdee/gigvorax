import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { USE_SUPABASE } from '../api/supabaseClient'
import { getSavedPerformerIds, savePerformer, unsavePerformer } from '../api/queries'

const SavedContext = createContext(null)

const SAVED_KEY = 'gigvorax_saved_performers'

// Mock-mode-only persistence, same convention as FollowContext's followed-ids
// list — a real Supabase project (via the `saved_performers` table) is the
// source of truth once connected, so this is only ever read/written when
// USE_SUPABASE is false.
function loadSaved() {
  try {
    const saved = localStorage.getItem(SAVED_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // fall through to empty
  }
  return []
}

export function SavedProvider({ children }) {
  const { user } = useAuth()
  const [savedIds, setSavedIds] = useState(() => (USE_SUPABASE ? [] : loadSaved()))

  // Load this signed-in user's real saved list once we know who they are.
  // Re-runs if they log out/in as someone else.
  useEffect(() => {
    if (!USE_SUPABASE) return
    let cancelled = false
    getSavedPerformerIds(user?.id).then((ids) => {
      if (!cancelled) setSavedIds(ids)
    })
    return () => {
      cancelled = true
    }
  }, [user?.id])

  useEffect(() => {
    if (!USE_SUPABASE) localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds))
  }, [savedIds])

  const isSaved = useCallback((performerId) => savedIds.includes(performerId), [savedIds])

  const save = useCallback(
    async (performerId) => {
      setSavedIds((prev) => (prev.includes(performerId) ? prev : [...prev, performerId]))
      if (USE_SUPABASE && user) await savePerformer(user.id, performerId)
    },
    [user]
  )

  const unsave = useCallback(
    async (performerId) => {
      setSavedIds((prev) => prev.filter((id) => id !== performerId))
      if (USE_SUPABASE && user) await unsavePerformer(user.id, performerId)
    },
    [user]
  )

  return (
    <SavedContext.Provider value={{ savedIds, isSaved, save, unsave }}>
      {children}
    </SavedContext.Provider>
  )
}

export function useSaved() {
  const ctx = useContext(SavedContext)
  if (!ctx) throw new Error('useSaved must be used within SavedProvider')
  return ctx
}
