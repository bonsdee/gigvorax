import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Film, AtSign } from 'lucide-react'
import { useTimeline } from '../context/TimelineContext'
import { getPerformers } from '../api/queries'
import { timeAgo } from '../utils/date'
import '../css/Timeline.css'

export default function Timeline({ performer }) {
  const { getPosts, ensureLoaded, toggleLike } = useTimeline()
  const [performers, setPerformers] = useState([])

  useEffect(() => {
    ensureLoaded(performer.id)
  }, [performer.id, ensureLoaded])

  // Only needed to resolve tagged performers' names/links in the "Featuring"
  // line below — a full performer list is small enough to fetch once here.
  useEffect(() => {
    let cancelled = false
    getPerformers().then((data) => {
      if (!cancelled) setPerformers(data)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const posts = getPosts(performer.id)

  if (posts.length === 0) return null

  return (
    <div>
      <h2 className="timeline-heading">Timeline</h2>
      <div className="timeline-posts">
        {posts.map((post) => {
          const tagged = (post.taggedIds ?? []).map((id) => performers.find((p) => p.id === id)).filter(Boolean)
          return (
            <div key={post.id} className="timeline-post">
              <div className="timeline-post-header">
                <img src={performer.avatar} alt={performer.name} className="timeline-avatar" />
                <div className="timeline-post-meta">
                  <p className="timeline-post-name">{performer.name}</p>
                  <p className="timeline-post-time">{timeAgo(post.postedAt)}</p>
                </div>
              </div>

              <div className="timeline-media">
                {post.type === 'image' ? (
                  <img src={post.url} alt={post.caption || ''} loading="lazy" className="timeline-media-content" />
                ) : (
                  <>
                    <video src={post.url} muted loop autoPlay playsInline controls className="timeline-media-content" />
                    <span className="timeline-duration-badge">
                      <Film size={10} /> {post.durationSec}s
                    </span>
                  </>
                )}
              </div>

              {post.caption && <p className="timeline-caption">{post.caption}</p>}

              {tagged.length > 0 && (
                <p className="timeline-featuring">
                  <AtSign size={12} />
                  Featuring{' '}
                  {tagged.map((p, i) => (
                    <span key={p.id}>
                      <Link to={`/performers/${p.id}`} className="timeline-tagged-link">{p.name}</Link>
                      {i < tagged.length - 1 && ','}
                    </span>
                  ))}
                </p>
              )}

              <button
                onClick={() => toggleLike(post.id)}
                className={`timeline-like-btn ${
                  post.likedByMe ? 'timeline-like-btn-active' : 'timeline-like-btn-inactive'
                }`}
              >
                <Heart size={16} className={post.likedByMe ? 'timeline-heart-filled' : ''} />
                {post.likeCount}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
