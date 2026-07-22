import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Film, AtSign, Users } from 'lucide-react'
import { useFollow } from '../context/FollowContext'
import { useTimeline } from '../context/TimelineContext'
import { getPerformers } from '../api/queries'
import { timeAgo } from '../utils/date'
import '../css/Newsfeed.css'

export default function Newsfeed() {
  const { followedIds, follow } = useFollow()
  const { getPosts, ensureLoaded, toggleLike } = useTimeline()
  const [performers, setPerformers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    getPerformers().then((data) => {
      if (cancelled) return
      setPerformers(data)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Load (or reuse the already-cached) posts for every performer this user
  // follows — TimelineContext is keyed per performer and no-ops if a
  // performer's posts are already loaded, so this is safe to re-run whenever
  // the follow list changes.
  useEffect(() => {
    followedIds.forEach((id) => ensureLoaded(id))
  }, [followedIds, ensureLoaded])

  const followedPerformers = useMemo(
    () => followedIds.map((id) => performers.find((p) => p.id === id)).filter(Boolean),
    [followedIds, performers]
  )

  const feedPosts = useMemo(() => {
    const merged = followedPerformers.flatMap((performer) =>
      getPosts(performer.id).map((post) => ({ ...post, performer }))
    )
    return merged.sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt))
  }, [followedPerformers, getPosts])

  // A handful of performers worth suggesting when the feed is empty —
  // trending ones first, since they're more likely to have something posted.
  const suggestions = useMemo(
    () => [...performers].sort((a, b) => (b.trending ? 1 : 0) - (a.trending ? 1 : 0)).slice(0, 6),
    [performers]
  )

  if (loading) {
    return (
      <div className="newsfeed-page">
        <p className="newsfeed-loading">Loading your feed…</p>
      </div>
    )
  }

  return (
    <div className="newsfeed-page">
      <div className="newsfeed-header">
        <h1 className="newsfeed-title">Newsfeed</h1>
        <p className="newsfeed-subtitle">Posts from the performers you follow, newest first.</p>
      </div>

      {followedPerformers.length === 0 ? (
        <div className="newsfeed-empty">
          <Users size={28} className="newsfeed-empty-icon" />
          <p className="newsfeed-empty-title">You're not following anyone yet</p>
          <p className="newsfeed-empty-text">
            Follow performers to see their updates here — try one of these to get started.
          </p>
          <div className="newsfeed-suggestion-grid">
            {suggestions.map((p) => (
              <div key={p.id} className="newsfeed-suggestion-card">
                <Link to={`/performers/${p.id}`} className="newsfeed-suggestion-identity">
                  <img src={p.avatar} alt={p.name} className="newsfeed-suggestion-avatar" />
                  <div>
                    <p className="newsfeed-suggestion-name">{p.name}</p>
                    <p className="newsfeed-suggestion-category">{p.category}</p>
                  </div>
                </Link>
                <button onClick={() => follow(p.id)} className="newsfeed-suggestion-follow-btn">
                  Follow
                </button>
              </div>
            ))}
          </div>
          <Link to="/search" className="newsfeed-browse-link">Browse all performers →</Link>
        </div>
      ) : feedPosts.length === 0 ? (
        <p className="newsfeed-no-posts">
          {followedPerformers.map((p) => p.name).join(', ')} haven't posted anything yet. Check back soon.
        </p>
      ) : (
        <div className="newsfeed-posts">
          {feedPosts.map((post) => {
            const tagged = (post.taggedIds ?? []).map((id) => performers.find((p) => p.id === id)).filter(Boolean)
            return (
              <div key={post.id} className="newsfeed-post">
                <div className="newsfeed-post-header">
                  <Link to={`/performers/${post.performer.id}`}>
                    <img src={post.performer.avatar} alt={post.performer.name} className="newsfeed-post-avatar" />
                  </Link>
                  <div className="newsfeed-post-meta">
                    <Link to={`/performers/${post.performer.id}`} className="newsfeed-post-name">
                      {post.performer.name}
                    </Link>
                    <p className="newsfeed-post-time">{timeAgo(post.postedAt)}</p>
                  </div>
                </div>

                <div className="newsfeed-media">
                  {post.type === 'image' ? (
                    <img src={post.url} alt={post.caption || ''} loading="lazy" className="newsfeed-media-content" />
                  ) : (
                    <>
                      <video src={post.url} muted loop autoPlay playsInline controls className="newsfeed-media-content" />
                      <span className="newsfeed-duration-badge">
                        <Film size={10} /> {post.durationSec}s
                      </span>
                    </>
                  )}
                </div>

                {post.caption && <p className="newsfeed-caption">{post.caption}</p>}

                {tagged.length > 0 && (
                  <p className="newsfeed-featuring">
                    <AtSign size={12} />
                    Featuring{' '}
                    {tagged.map((p, i) => (
                      <span key={p.id}>
                        <Link to={`/performers/${p.id}`} className="newsfeed-tagged-link">{p.name}</Link>
                        {i < tagged.length - 1 && ','}
                      </span>
                    ))}
                  </p>
                )}

                <button
                  onClick={() => toggleLike(post.id)}
                  className={`newsfeed-like-btn ${post.likedByMe ? 'newsfeed-like-btn-active' : 'newsfeed-like-btn-inactive'}`}
                >
                  <Heart size={16} className={post.likedByMe ? 'newsfeed-heart-filled' : ''} />
                  {post.likeCount}
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
