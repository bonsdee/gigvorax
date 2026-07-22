import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { USE_SUPABASE } from '../api/supabaseClient'
import { getFollowedPerformerIds, followPerformer, unfollowPerformer } from '../api/queries'

const FollowContext = createContext(null)

const FOLLOWED_KEY = 'gigvorax_followed_performers'

// Mock-mode-only persistence, same convention as TimelineContext's liked-post
// ids — a real Supabase project (via the `follows` table) is the source of
// truth once connected, so this is only ever read/written when USE_SUPABASE
// is false.
function loadFollowed() {
  try {
    const saved = localStorage.getItem(FOLLOWED_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // fall through to empty
  }
  return []
}

export function FollowProvider({ children }) {
  const { user } = useAuth()
  const [followedIds, setFollowedIds] = useState(() => (USE_SUPABASE ? [] : loadFollowed()))

  // Load this signed-in user's real follow list once we know who they are.
  // Re-runs if they log out/in as someone else.
  useEffect(() => {
    if (!USE_SUPABASE) return
    let cancelled = false
    getFollowedPerformerIds(user?.id).then((ids) => {
      if (!cancelled) setFollowedIds(ids)
    })
    return () => {
      cancelled = true
    }
  }, [user?.id])

  useEffect(() => {
    if (!USE_SUPABASE) localStorage.setItem(FOLLOWED_KEY, JSON.stringify(followedIds))
  }, [followedIds])

  const isFollowing = useCallback((performerId) => followedIds.includes(performerId), [followedIds])

  const follow = useCallback(
    async (performerId) => {
      setFollowedIds((prev) => (prev.includes(performerId) ? prev : [...prev, performerId]))
      if (USE_SUPABASE && user) await followPerformer(user.id, performerId)
    },
    [user]
  )

  const unfollow = useCallback(
    async (performerId) => {
      setFollowedIds((prev) => prev.filter((id) => id !== performerId))
      if (USE_SUPABASE && user) await unfollowPerformer(user.id, performerId)
    },
    [user]
  )

  return (
    <FollowContext.Provider value={{ followedIds, isFollowing, follow, unfollow }}>
      {children}
    </FollowContext.Provider>
  )
}

export function useFollow() {
  const ctx = useContext(FollowContext)
  if (!ctx) throw new Error('useFollow must be used within FollowProvider')
  return ctx
}
