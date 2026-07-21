import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Star, TrendingUp, Eye } from 'lucide-react'
import { getLeaderboard } from '../api/queries'
import RatingStars from '../components/RatingStars'
import '../css/Leaderboard.css'

const TABS = [
  { key: 'topRated', label: 'Top Rated', icon: Star },
  { key: 'trending', label: 'Trending', icon: TrendingUp },
]

export default function Leaderboard() {
  const [tab, setTab] = useState('topRated')
  const [leaderboard, setLeaderboard] = useState({ topRated: [], trending: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    getLeaderboard().then((data) => {
      if (cancelled) return
      setLeaderboard(data)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const list = leaderboard[tab]

  return (
    <div className="leaderboard-container">
      <h1 className="leaderboard-title">Gigvorax Leaderboard</h1>
      <p className="leaderboard-subtitle">See who's topping the charts this month.</p>

      <div className="leaderboard-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`leaderboard-tab-btn ${
              tab === t.key ? 'leaderboard-tab-btn-active' : 'leaderboard-tab-btn-inactive'
            }`}
          >
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="leaderboard-loading">Loading leaderboard…</p>
      ) : (
        <div className="leaderboard-list">
          {list.map((p, i) => (
            <Link key={p.id} to={`/performers/${p.id}`} className="leaderboard-item">
              <span className={`leaderboard-rank ${i < 3 ? 'leaderboard-rank-top' : 'leaderboard-rank-normal'}`}>#{i + 1}</span>
              <img src={p.avatar} alt={p.name} className="leaderboard-avatar" />
              <div className="leaderboard-info">
                <p className="leaderboard-name">{p.name}</p>
                <p className="leaderboard-meta">{p.category} · {p.location}</p>
              </div>
              <div className="leaderboard-stats">
                {tab === 'topRated' ? (
                  <RatingStars rating={p.rating} count={p.reviewCount} size={13} />
                ) : (
                  <span className="leaderboard-views">
                    <Eye size={14} /> {p.views.toLocaleString()} views
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
