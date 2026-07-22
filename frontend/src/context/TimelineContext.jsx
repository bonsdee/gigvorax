import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { getTimelinePosts, addTimelinePost, removeTimelinePost } from '../api/queries'

const TimelineContext = createContext(null)

const LIKED_KEY = 'gigvorax_liked_posts'

// Post media (post.url) is a real Supabase Storage URL once uploaded (see
// src/api/storage.js#uploadMedia, called from PostComposer.jsx before a post
// is ever added here) — it persists across reloads and is visible to anyone,
// not just this browser session. Mock mode still falls back to a short-lived
// local object URL, which is fine since mock/demo data resets on every
// reload regardless. Which posts *you've* liked is small, purely-local, and
// doesn't need a real backend, so it stays in localStorage exactly as before.
function loadLikedIds() {
  try {
    const saved = localStorage.getItem(LIKED_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // fall through to empty
  }
  return []
}

export function TimelineProvider({ children }) {
  // Keyed by performerId. undefined = never requested, null = loading,
  // array = loaded.
  const [postsByPerformer, setPostsByPerformer] = useState({})
  const [likedIds, setLikedIds] = useState(loadLikedIds)

  useEffect(() => {
    localStorage.setItem(LIKED_KEY, JSON.stringify(likedIds))
  }, [likedIds])

  // Components that render a performer's timeline (Timeline.jsx) call this
  // once on mount/id-change; it's a no-op if that performer's posts are
  // already loaded or already loading.
  const ensureLoaded = useCallback((performerId) => {
    setPostsByPerformer((prev) => {
      if (prev[performerId] !== undefined) return prev
      getTimelinePosts(performerId).then((posts) => {
        setPostsByPerformer((p) => ({ ...p, [performerId]: posts }))
      })
      return { ...prev, [performerId]: null }
    })
  }, [])

  const getPosts = useCallback(
    (performerId) => {
      const posts = postsByPerformer[performerId]
      if (!posts) return [] // not loaded yet, or still loading
      return posts.map((post) => ({
        ...post,
        likedByMe: likedIds.includes(post.id),
        likeCount: (post.likes ?? 0) + (likedIds.includes(post.id) ? 1 : 0),
      }))
    },
    [postsByPerformer, likedIds]
  )

  const addPost = useCallback(async (performerId, post) => {
    const saved = await addTimelinePost(performerId, post)
    setPostsByPerformer((prev) => ({
      ...prev,
      [performerId]: [saved ?? post, ...(prev[performerId] ?? [])],
    }))
  }, [])

  const removePost = useCallback(
    async (performerId, postId) => {
      const current = postsByPerformer[performerId] ?? []
      const target = current.find((p) => p.id === postId)
      if (target?.url?.startsWith('blob:')) URL.revokeObjectURL(target.url)
      await removeTimelinePost(postId)
      setPostsByPerformer((prev) => ({ ...prev, [performerId]: current.filter((p) => p.id !== postId) }))
      setLikedIds((prev) => prev.filter((id) => id !== postId))
    },
    [postsByPerformer]
  )

  const toggleLike = useCallback((postId) => {
    setLikedIds((prev) => (prev.includes(postId) ? prev.filter((id) => id !== postId) : [...prev, postId]))
  }, [])

  return (
    <TimelineContext.Provider value={{ getPosts, ensureLoaded, addPost, removePost, toggleLike }}>
      {children}
    </TimelineContext.Provider>
  )
}

export function useTimeline() {
  const ctx = useContext(TimelineContext)
  if (!ctx) throw new Error('useTimeline must be used within TimelineProvider')
  return ctx
}
