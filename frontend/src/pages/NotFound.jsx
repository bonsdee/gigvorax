import { Link } from 'react-router-dom'
import '../css/NotFound.css'

export default function NotFound() {
  return (
    <div className="not-found-page">
      <p className="not-found-code">404</p>
      <h1 className="not-found-heading">Page not found</h1>
      <p className="not-found-subtitle">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/" className="not-found-home-link">
        Back home
      </Link>
    </div>
  )
}
