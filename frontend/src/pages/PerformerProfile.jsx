import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { MapPin, BadgeCheck, MessageCircle, Eye, UserPlus, UserCheck, Loader2, Bookmark, BookmarkCheck } from 'lucide-react'
import { getPerformerById, getReviewsForPerformer, getOrCreateThreadWithPerformer } from '../api/queries'
import { useAuth } from '../context/AuthContext'
import { useFollow } from '../context/FollowContext'
import { useSaved } from '../context/SavedContext'
import RatingStars from '../components/RatingStars'
import BookingModal from '../components/BookingModal'
import Timeline from '../components/Timeline'
import '../css/PerformerProfile.css'

export default function PerformerProfile() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { isFollowing, follow, unfollow } = useFollow()
  const { isSaved, save, unsave } = useSaved()
  const [performer, setPerformer] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [showBooking, setShowBooking] = useState(false)
  const [followBusy, setFollowBusy] = useState(false)
  const [saveBusy, setSaveBusy] = useState(false)
  const [messaging, setMessaging] = useState(false)
  const [messageError, setMessageError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    Promise.all([getPerformerById(id), getReviewsForPerformer(id)]).then(([performerData, reviewsData]) => {
      if (cancelled) return
      setPerformer(performerData)
      setReviews(reviewsData)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) {
    return <p className="performer-profile-loading">Loading performer…</p>
  }

  if (!performer) {
    return (
      <div className="performer-profile-not-found">
        <p className="performer-profile-not-found-text">Performer not found.</p>
        <Link to="/search" className="performer-profile-not-found-link">← Back to search</Link>
      </div>
    )
  }

  const following = isFollowing(performer.id)
  const saved = isSaved(performer.id)
  const isOwnListing = user && performer.profileId && user.id === performer.profileId

  const handleToggleFollow = async () => {
    setFollowBusy(true)
    try {
      await (following ? unfollow(performer.id) : follow(performer.id))
    } finally {
      setFollowBusy(false)
    }
  }

  const handleToggleSave = async () => {
    setSaveBusy(true)
    try {
      await (saved ? unsave(performer.id) : save(performer.id))
    } finally {
      setSaveBusy(false)
    }
  }

  // Finds-or-creates the real conversation with this performer (see
  // getOrCreateThreadWithPerformer in src/api/queries.js) and hands it to the
  // Messages page via router state so you land straight on it — replacing
  // the old plain link to an empty Messages page with no way to start a new
  // conversation at all.
  const handleMessage = async () => {
    if (!user) {
      navigate('/login')
      return
    }
    setMessageError('')
    setMessaging(true)
    try {
      const thread = await getOrCreateThreadWithPerformer(performer, user)
      navigate('/messages', { state: { thread } })
    } catch {
      setMessageError('Could not start a conversation. Please try again.')
    } finally {
      setMessaging(false)
    }
  }

  return (
    <div>
      <div className="performer-profile-cover">
        <img src={performer.cover} alt="" className="performer-profile-cover-img" />
        <div className="performer-profile-cover-fade" />
      </div>

      <div className="performer-profile-container">
        <div className="performer-profile-header">
          <div className="performer-profile-identity">
            <img src={performer.avatar} alt={performer.name} className="performer-profile-avatar" />
            <div>
              <div className="performer-profile-name-row">
                <h1 className="performer-profile-name">{performer.name}</h1>
                {performer.verified && <BadgeCheck size={20} className="performer-profile-verified-icon" />}
              </div>
              <p className="performer-profile-category">{performer.category}</p>
              <p className="performer-profile-location"><MapPin size={14} /> {performer.location}</p>
            </div>
          </div>
          <div className="performer-profile-actions">
            {!isOwnListing && (
              <button
                onClick={handleToggleFollow}
                disabled={followBusy}
                className={following ? 'performer-profile-following-btn' : 'performer-profile-follow-btn'}
              >
                {following ? <UserCheck size={16} /> : <UserPlus size={16} />}
                {following ? 'Following' : 'Follow'}
              </button>
            )}
            {!isOwnListing && (
              <button
                onClick={handleToggleSave}
                disabled={saveBusy}
                className={saved ? 'performer-profile-following-btn' : 'performer-profile-follow-btn'}
              >
                {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                {saved ? 'Saved' : 'Save'}
              </button>
            )}
            <button
              onClick={handleMessage}
              disabled={messaging}
              className="performer-profile-message-link"
            >
              {messaging ? <Loader2 size={16} className="performer-profile-message-spinner" /> : <MessageCircle size={16} />}
              {messaging ? 'Starting…' : 'Message'}
            </button>
            <button
              onClick={() => setShowBooking(true)}
              className="performer-profile-book-btn"
            >
              Request to book
            </button>
          </div>
          {messageError && <p className="performer-profile-message-error">{messageError}</p>}
        </div>

        <div className="performer-profile-stats">
          <RatingStars rating={performer.rating} count={performer.reviewCount} />
          <span className="performer-profile-views"><Eye size={14} /> {performer.views.toLocaleString()} profile views</span>
          <span className="performer-profile-price">Starting at ₱{performer.priceFrom.toLocaleString()}</span>
        </div>

        <div className="performer-profile-grid">
          <div className="performer-profile-main-col">
            <h2 className="performer-profile-section-heading">About</h2>
            <p className="performer-profile-bio">{performer.bio}</p>

            <div className="performer-profile-tags">
              {performer.tags.map((t) => (
                <span key={t} className="performer-profile-tag">{t}</span>
              ))}
            </div>

            <Timeline performer={performer} />

            <h2 className="performer-profile-reviews-heading">Reviews ({reviews.length})</h2>
            <div className="performer-profile-reviews-list">
              {reviews.length === 0 && <p className="performer-profile-no-reviews">No reviews yet.</p>}
              {reviews.map((r) => (
                <div key={r.id} className="performer-profile-review-card">
                  <div className="performer-profile-review-header">
                    <p className="performer-profile-review-client">{r.clientName}</p>
                    <RatingStars rating={r.rating} showValue={false} size={13} />
                  </div>
                  <p className="performer-profile-review-text">{r.text}</p>
                  <p className="performer-profile-review-date">{r.date}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="performer-profile-sidebar-card">
              <h3 className="performer-profile-sidebar-heading">Availability</h3>
              <p className="performer-profile-sidebar-text">Send a request for your date — {performer.name} will confirm within 24 hours.</p>
              <button
                onClick={() => setShowBooking(true)}
                className="performer-profile-sidebar-book-btn"
              >
                Check availability & book
              </button>
            </div>
          </div>
        </div>
      </div>

      {showBooking && <BookingModal performer={performer} onClose={() => setShowBooking(false)} />}
    </div>
  )
}
