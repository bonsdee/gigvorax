import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark } from 'lucide-react'
import { useSaved } from '../context/SavedContext'
import { getPerformers } from '../api/queries'
import PerformerCard from '../components/PerformerCard'
import '../css/Saved.css'

// Reachable from the Dashboard's "Saved performers" stat tile and the
// bookmark icon on PerformerCard/PerformerProfile — this is just those
// performers filtered down to the ones you've actually bookmarked.
export default function Saved() {
  const { savedIds } = useSaved()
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

  const savedPerformers = useMemo(
    () => savedIds.map((id) => performers.find((p) => p.id === id)).filter(Boolean),
    [savedIds, performers]
  )

  if (loading) {
    return (
      <div className="saved-page">
        <p className="saved-loading">Loading your saved performers…</p>
      </div>
    )
  }

  return (
    <div className="saved-page">
      <div className="saved-header">
        <h1 className="saved-title">Saved performers</h1>
        <p className="saved-subtitle">Performers you've bookmarked for later.</p>
      </div>

      {savedPerformers.length === 0 ? (
        <div className="saved-empty-state">
          <Bookmark size={28} className="saved-empty-icon" />
          <p className="saved-empty-title">Nothing saved yet</p>
          <p className="saved-empty-text">
            Tap the bookmark icon on a performer's card or profile to save them here for later.
          </p>
          <Link to="/search" className="saved-browse-link">Browse performers →</Link>
        </div>
      ) : (
        <div className="saved-results-grid">
          {savedPerformers.map((p) => <PerformerCard key={p.id} performer={p} />)}
        </div>
      )}
    </div>
  )
}
