import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ShieldCheck, CalendarCheck, MessageSquare, Star, TrendingUp, Flame, MapPin, ArrowRight } from 'lucide-react'
import PerformerCard from '../components/PerformerCard'
import { categories } from '../api/mockData'
import { getPerformers, getGigPostings, getLeaderboard } from '../api/queries'
import { daysUntil, formatEventDate } from '../utils/date'
import '../css/Landing.css'

export default function Landing() {
  const [performers, setPerformers] = useState([])
  const [gigPostings, setGigPostings] = useState([])
  const [leaderboard, setLeaderboard] = useState({ topRated: [], trending: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    Promise.all([getPerformers(), getGigPostings(), getLeaderboard()]).then(
      ([performersData, gigPostingsData, leaderboardData]) => {
        if (cancelled) return
        setPerformers(performersData)
        setGigPostings(gigPostingsData)
        setLeaderboard(leaderboardData)
        setLoading(false)
      }
    )
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <div>
        <p className="landing-loading">Loading…</p>
      </div>
    )
  }

  const featured = performers.slice(0, 3)
  const openGigs = [...gigPostings]
    .filter((g) => daysUntil(g.date) >= 0)
    .sort((a, b) => daysUntil(a.date) - daysUntil(b.date))
    .slice(0, 3)

  return (
    <div>
      {/* Hero */}
      <section className="landing-hero">
        <div className="landing-hero-glow" />
        <div className="landing-hero-inner">
          <div className="landing-hero-content">
            <span className="landing-hero-badge">
              The booking marketplace for live talent
            </span>
            <h1 className="landing-hero-title">
              Book unforgettable
              <span className="landing-hero-highlight"> live performers</span> for your next event
            </h1>
            <p className="landing-hero-description">
              Gigvorax connects clients with bands, DJs, and solo artists — browse verified profiles,
              check availability, message directly, and book securely, all in one place.
            </p>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="landing-hero-search-form"
            >
              <div className="landing-hero-search-box">
                <Search size={18} className="landing-hero-search-icon" />
                <input
                  placeholder="Search DJs, bands, solo artists..."
                  className="landing-hero-search-input"
                />
              </div>
              <Link
                to="/search"
                className="landing-hero-search-btn"
              >
                Search Talent
              </Link>
            </form>

            <div className="landing-hero-categories">
              {categories.slice(0, 6).map((c) => (
                <Link
                  key={c}
                  to={`/search?category=${encodeURIComponent(c)}`}
                  className="landing-category-pill"
                >
                  {c}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="landing-section">
        <h2 className="landing-section-title">How Gigvorax works</h2>
        <div className="landing-how-it-works-grid">
          {[
            { icon: Search, title: 'Discover', text: 'Browse verified performers filtered by category, location, price, and availability.' },
            { icon: MessageSquare, title: 'Connect', text: 'Message performers directly to discuss your event details before booking.' },
            { icon: CalendarCheck, title: 'Book & Pay', text: 'Confirm your date, pay a secure deposit, and get ready for the big day.' },
          ].map((s) => (
            <div key={s.title} className="landing-how-it-works-card">
              <div className="landing-how-it-works-icon">
                <s.icon size={20} />
              </div>
              <h3 className="landing-how-it-works-title">{s.title}</h3>
              <p className="landing-how-it-works-text">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured performers */}
      <section className="landing-section">
        <div className="landing-section-header">
          <h2 className="landing-section-title">Featured performers</h2>
          <Link to="/search" className="landing-view-all-link">View all →</Link>
        </div>
        <div className="landing-featured-grid">
          {featured.map((p) => <PerformerCard key={p.id} performer={p} />)}
        </div>
      </section>

      {/* Gig Board teaser */}
      <section className="landing-section">
        <div className="landing-section-header">
          <div>
            <h2 className="landing-section-title">Gig Board</h2>
            <p className="landing-gig-teaser-subtitle">Event hosts post openings — performers browse and apply.</p>
          </div>
          <Link to="/gigs" className="landing-browse-gigs-link">
            Browse gigs <ArrowRight size={15} />
          </Link>
        </div>
        <div className="landing-gig-teaser-grid">
          {openGigs.map((g) => {
            const urgent = daysUntil(g.date) <= 1
            return (
              <Link
                key={g.id}
                to="/gigs"
                className="landing-gig-teaser-card"
              >
                <div className="landing-gig-teaser-card-header">
                  <span className="landing-gig-teaser-category">{g.category}</span>
                  {urgent && (
                    <span className="landing-gig-teaser-urgent">
                      <Flame size={12} /> {formatEventDate(g.date)}
                    </span>
                  )}
                </div>
                <h3 className="landing-gig-teaser-title">{g.title}</h3>
                <p className="landing-gig-teaser-location"><MapPin size={12} /> {g.location}</p>
                <p className="landing-gig-teaser-budget">₱{g.budgetFrom.toLocaleString()}–{g.budgetTo.toLocaleString()}</p>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Leaderboard teaser */}
      <section className="landing-section">
        <div className="landing-leaderboard-card">
          <div className="landing-leaderboard-header">
            <div>
              <span className="landing-leaderboard-badge">
                <Star size={14} className="landing-leaderboard-badge-icon" /> Top Rated This Month
              </span>
              <h2 className="landing-leaderboard-title">The Gigvorax Leaderboard</h2>
            </div>
            <Link to="/leaderboard" className="landing-leaderboard-link">
              See full leaderboard
            </Link>
          </div>
          <div className="landing-leaderboard-grid">
            {leaderboard.topRated.map((p, i) => (
              <Link key={p.id} to={`/performers/${p.id}`} className="landing-leaderboard-item">
                <span className="landing-leaderboard-rank">#{i + 1}</span>
                <img src={p.avatar} className="landing-leaderboard-avatar" alt={p.name} />
                <div className="landing-leaderboard-info">
                  <p className="landing-leaderboard-name">{p.name}</p>
                  <p className="landing-leaderboard-rating">★ {p.rating}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="landing-section-trust">
        <div className="landing-trust-grid">
          {[
            { icon: ShieldCheck, title: 'Verified profiles', text: 'ID-verified performers with authentic reviews.' },
            { icon: CalendarCheck, title: 'Secure booking', text: 'Deposits and payments protected end-to-end.' },
            { icon: TrendingUp, title: 'Built for gigs', text: 'From intimate parties to full-scale productions.' },
          ].map((t) => (
            <div key={t.title} className="landing-trust-card">
              <t.icon size={20} className="landing-trust-icon" />
              <div>
                <p className="landing-trust-title">{t.title}</p>
                <p className="landing-trust-text">{t.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
