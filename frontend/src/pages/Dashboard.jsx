import { useCallback, useEffect, useState } from 'react'
import { CalendarCheck, Star, Wallet, Eye, MessageCircle, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getBookings, getPerformers, getMyPerformerProfile, createPerformerProfile, updateBookingStatus } from '../api/queries'
import { USE_SUPABASE } from '../api/supabaseClient'
import StatCard from '../components/StatCard'
import PostComposer from '../components/PostComposer'
import Timeline from '../components/Timeline'
import PerformerOnboardingForm from '../components/PerformerOnboardingForm'
import '../css/Dashboard.css'

const statusStyles = {
  confirmed: 'dashboard-status-confirmed',
  pending: 'dashboard-status-pending',
  completed: 'dashboard-status-completed',
  declined: 'dashboard-status-declined',
}

export default function Dashboard() {
  const { user, switchRole } = useAuth()
  const isPerformer = user?.role === 'performer'
  const [bookings, setBookings] = useState([])
  const [myProfile, setMyProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (USE_SUPABASE) {
      const [bookingsResult, mine] = await Promise.all([getBookings(), getMyPerformerProfile(user?.id)])
      setBookings(bookingsResult)
      setMyProfile(mine) // null until this user creates their own listing — see below
    } else {
      const [bookingsResult, performersResult] = await Promise.all([getBookings(), getPerformers()])
      setBookings(bookingsResult)
      setMyProfile(performersResult[0]) // stand-in for "my performer profile" in the demo
    }
    setLoading(false)
  }, [user?.id])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    load().then(() => {
      if (cancelled) return
    })
    return () => {
      cancelled = true
    }
  }, [load])

  const handleCreateProfile = async (form) => {
    const created = await createPerformerProfile(form, user)
    setMyProfile(created)
  }

  const handleDecision = async (bookingId, status) => {
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)))
    if (USE_SUPABASE) await updateBookingStatus(bookingId, status)
  }

  if (loading) {
    return (
      <div className="dashboard-page">
        <p className="dashboard-loading">Loading dashboard…</p>
      </div>
    )
  }

  // Requests addressed to *this* performer listing, not every booking this
  // RLS query happens to return (which also includes the signed-in user's
  // own client-side bookings and unclaimed demo rows — see
  // supabase/schema.sql).
  const performerBookings = myProfile ? bookings.filter((b) => b.performerId === myProfile.id) : []

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-heading">
            Welcome back, {user?.name?.split(' ')[0] ?? 'there'} 👋
          </h1>
          <p className="dashboard-subtitle">
            {isPerformer ? "Here's how your gigs are performing." : "Here's an overview of your bookings."}
          </p>
        </div>
        {/* Demo-only affordance: real apps set role at signup. Kept here so both
            dashboard views are explorable without creating two accounts. */}
        <div className="dashboard-role-toggle">
          <button
            onClick={() => switchRole('client')}
            className={`dashboard-toggle-btn ${!isPerformer ? 'dashboard-toggle-active' : 'dashboard-toggle-inactive'}`}
          >
            Client view
          </button>
          <button
            onClick={() => switchRole('performer')}
            className={`dashboard-toggle-btn ${isPerformer ? 'dashboard-toggle-active' : 'dashboard-toggle-inactive'}`}
          >
            Performer view
          </button>
        </div>
      </div>

      {isPerformer ? (
        myProfile ? (
          <>
            <div className="dashboard-stat-grid">
              <StatCard icon={CalendarCheck} label="Upcoming gigs" value={performerBookings.filter((b) => b.status !== 'completed').length} />
              <StatCard icon={Star} label="Average rating" value={myProfile.rating} accent="gold" />
              <StatCard icon={Eye} label="Profile views" value={myProfile.views.toLocaleString()} accent="accent" />
              <StatCard icon={Wallet} label="Earnings (30d)" value={`₱${performerBookings.reduce((s, b) => s + b.amount, 0).toLocaleString()}`} />
            </div>

            <div className="dashboard-section">
              <PostComposer performerId={myProfile.id} />
            </div>

            <div className="dashboard-section">
              <Timeline performer={myProfile} />
            </div>

            <div className="dashboard-panel">
              <div className="dashboard-panel-header">
                <h2 className="dashboard-panel-title">Booking requests</h2>
              </div>
              <div className="dashboard-list">
                {performerBookings.length === 0 && (
                  <p className="dashboard-empty-text">No booking requests yet.</p>
                )}
                {performerBookings.map((b) => (
                  <div key={b.id} className="dashboard-row">
                    <div>
                      <p className="dashboard-strong-text">{b.eventType} — {b.clientName}</p>
                      <p className="dashboard-row-meta">{b.date} at {b.time} · {b.venue}</p>
                    </div>
                    <div className="dashboard-row-actions">
                      <span className="dashboard-strong-text">₱{b.amount.toLocaleString()}</span>
                      <span className={`dashboard-status-badge ${statusStyles[b.status]}`}>{b.status}</span>
                      {b.status === 'pending' && (
                        <div className="dashboard-decision-actions">
                          <button onClick={() => handleDecision(b.id, 'confirmed')} className="dashboard-accept-btn">Accept</button>
                          <button onClick={() => handleDecision(b.id, 'declined')} className="dashboard-decline-btn">Decline</button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="dashboard-section">
            <PerformerOnboardingForm user={user} onCreate={handleCreateProfile} />
          </div>
        )
      ) : (
        <>
          <div className="dashboard-stat-grid-client">
            <StatCard icon={CalendarCheck} label="Active bookings" value={bookings.filter((b) => b.status !== 'completed').length} />
            <StatCard icon={MessageCircle} label="Conversations" value={2} accent="accent" />
            <StatCard icon={Users} label="Saved performers" value={4} accent="gold" />
          </div>

          <div className="dashboard-panel">
            <div className="dashboard-panel-header">
              <h2 className="dashboard-panel-title">Your bookings</h2>
            </div>
            <div className="dashboard-list">
              {bookings.map((b) => (
                <div key={b.id} className="dashboard-row">
                  <div>
                    <p className="dashboard-strong-text">{b.eventType} — {b.performerName}</p>
                    <p className="dashboard-row-meta">{b.date} at {b.time} · {b.venue}</p>
                  </div>
                  <div className="dashboard-row-actions">
                    <span className="dashboard-strong-text">₱{b.amount.toLocaleString()}</span>
                    <span className={`dashboard-status-badge ${statusStyles[b.status]}`}>{b.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
