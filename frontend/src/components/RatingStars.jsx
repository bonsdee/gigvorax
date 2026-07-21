import { Star } from 'lucide-react'
import '../css/RatingStars.css'

export default function RatingStars({ rating = 0, size = 14, showValue = true, count }) {
  const full = Math.round(rating)
  return (
    <span className="rating-stars">
      <span className="rating-stars-icons">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={size}
            className={i < full ? 'rating-stars-star-filled' : 'rating-stars-star-empty'}
          />
        ))}
      </span>
      {showValue && <span className="rating-stars-value">{rating.toFixed(1)}</span>}
      {typeof count === 'number' && <span className="rating-stars-count">({count})</span>}
    </span>
  )
}
