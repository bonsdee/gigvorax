import { CalendarCheck, Star, Wallet, Eye, MessageCircle, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { bookings, performers } from '../api/mockData'
import StatCard from '../components/StatCard'
import PostComposer from '../components/PostComposer'
import Timeline from '../components/Timeline'
import '../css/Dashboard.css'

const statusStyles = {
  confirmed: 'dashboard-status-confirmed',
  pending: 'dashboard-status-pending',
  completed: 'dashboard-status-completed',
}

export default function Dashboard() {
  const { user, switchRole } = useAuth()
  const isPerformer = user?.role === 'performer'
  const myProfile = performers[0] // stand-in for "my performer profile" in the demo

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
        <>
          <div className="dashboard-stat-grid">
            <StatCard icon={CalendarCheck} label="Upcoming gigs" value={bookings.filter((b) => b.status !== 'completed').length} />
            <StatCard icon={Star} label="Average rating" value={myProfile.rating} accent="gold" />
            <StatCard icon={Eye} label="Profile views" value={myProfile.views.toLocaleString()} accent="accent" />
            <StatCard icon={Wallet} label="Earnings (30d)" value={`₱${bookings.reduce((s, b) => s + b.amount, 0).toLocaleString()}`} />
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
              {bookings.map((b) => (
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
                        <button className="dashboard-accept-btn">Accept</button>
                        <button className="dashboard-decline-btn">Decline</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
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
