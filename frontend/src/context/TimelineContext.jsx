import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { performers } from '../api/mockData'

const TimelineContext = createContext(null)

const LIKED_KEY = 'gigvorax_liked_posts'

// Uploaded photos/clips live in memory for the session (object URLs die on
// reload anyway, and videos are too large to safely stash in localStorage
// like the rest of the app's demo state). Which posts *you* have liked is
// small and safe to persist though, so that survives a reload even though
// the posts themselves reseed from mockData. Wiring this to a real backend
// (a Post/Like table behind a Spring Boot endpoint) is the natural next
// step once the app goes live.
function seedPosts() {
  const map = {}
  performers.forEach((p) => {
    map[p.id] = p.posts ?? []
  })
  return map
}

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
  const [postsByPerformer, setPostsByPerformer] = useState(seedPosts)
  const [likedIds, setLikedIds] = useState(loadLikedIds)

  useEffect(() => {
    localStorage.setItem(LIKED_KEY, JSON.stringify(likedIds))
  }, [likedIds])

  const getPosts = useCallback(
    (performerId) => {
      const posts = postsByPerformer[performerId] ?? []
      return posts.map((post) => ({
        ...post,
        likedByMe: likedIds.includes(post.id),
        likeCount: (post.likes ?? 0) + (likedIds.includes(post.id) ? 1 : 0),
      }))
    },
    [postsByPerformer, likedIds]
  )

  const addPost = useCallback((performerId, post) => {
    setPostsByPerformer((prev) => ({
      ...prev,
      [performerId]: [post, ...(prev[performerId] ?? [])],
    }))
  }, [])

  const removePost = useCallback((performerId, postId) => {
    setPostsByPerformer((prev) => {
      const current = prev[performerId] ?? []
      const target = current.find((p) => p.id === postId)
      if (target?.url?.startsWith('blob:')) URL.revokeObjectURL(target.url)
      return { ...prev, [performerId]: current.filter((p) => p.id !== postId) }
    })
    setLikedIds((prev) => prev.filter((id) => id !== postId))
  }, [])

  const toggleLike = useCallback((postId) => {
    setLikedIds((prev) => (prev.includes(postId) ? prev.filter((id) => id !== postId) : [...prev, postId]))
  }, [])

  return (
    <TimelineContext.Provider value={{ getPosts, addPost, removePost, toggleLike }}>
      {children}
    </TimelineContext.Provider>
  )
}

export function useTimeline() {
  const ctx = useContext(TimelineContext)
  if (!ctx) throw new Error('useTimeline must be used within TimelineProvider')
  return ctx
}
