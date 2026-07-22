import { Link } from 'react-router-dom'
import { MapPin, BadgeCheck, Navigation, Bookmark } from 'lucide-react'
import RatingStars from './RatingStars'
import { useSaved } from '../context/SavedContext'
import { formatDistanceKm } from '../utils/geo'
import '../css/PerformerCard.css'

export default function PerformerCard({ performer }) {
  const { isSaved, save, unsave } = useSaved()
  const saved = isSaved(performer.id)

  // The card is a single big <Link>, so the bookmark button needs to stop
  // the click from also navigating to the performer's profile.
  const handleToggleSave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    saved ? unsave(performer.id) : save(performer.id)
  }

  return (
    <Link
      to={`/performers/${performer.id}`}
      className="performer-card group"
    >
      <div className="performer-card-cover">
        <img src={performer.cover} alt="" className="performer-card-cover-img" />
        <div className="performer-card-gradient" />
        {performer.trending && (
          <span className="performer-card-trending-badge">
            Trending
          </span>
        )}
        <button
          onClick={handleToggleSave}
          className={`performer-card-save-btn ${saved ? 'performer-card-save-btn-active' : ''}`}
          aria-label={saved ? 'Remove from saved performers' : 'Save performer'}
        >
          <Bookmark size={14} className={saved ? 'performer-card-save-icon-filled' : ''} />
        </button>
        <img
          src={performer.avatar}
          alt={performer.name}
          className="performer-card-avatar"
        />
      </div>
      <div className="performer-card-body">
        <div className="performer-card-name-row">
          <h3 className="performer-card-name">{performer.name}</h3>
          {performer.verified && <BadgeCheck size={16} className="performer-card-verified-icon" />}
        </div>
        <p className="performer-card-category">{performer.category}</p>
        <p className="performer-card-location">
          <MapPin size={12} /> {performer.location}
          {performer.distanceKm != null && (
            <span className="performer-card-distance">
              <Navigation size={11} /> {formatDistanceKm(performer.distanceKm)}
            </span>
          )}
        </p>
        <div className="performer-card-rating-row">
          <RatingStars rating={performer.rating} count={performer.reviewCount} size={13} />
        </div>
        <div className="performer-card-price-row">
          <span className="performer-card-price-label">Starting at</span>
          <span className="performer-card-price">₱{performer.priceFrom.toLocaleString()}</span>
        </div>
      </div>
    </Link>
  )
}
