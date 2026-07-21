import { Link } from 'react-router-dom'
import { MapPin, BadgeCheck, Navigation } from 'lucide-react'
import RatingStars from './RatingStars'
import { formatDistanceKm } from '../utils/geo'
import '../css/PerformerCard.css'

export default function PerformerCard({ performer }) {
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
