import { useState } from 'react'
import { X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { currentUserMock } from '../api/mockData'
import { categories } from '../api/queries'
import '../css/PostGigModal.css'

export default function PostGigModal({ onClose, onSubmit }) {
  const { user } = useAuth()
  const [form, setForm] = useState({
    title: '',
    eventType: '',
    category: categories[0],
    date: '',
    time: '',
    location: '',
    budgetFrom: '',
    budgetTo: '',
    description: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      // onSubmit (GigBoard.jsx#handleCreate) owns the real-vs-demo branching
      // and its own simulated delay for the demo path — nothing to fake here.
      await onSubmit({
        ...form,
        budgetFrom: Number(form.budgetFrom) || 0,
        budgetTo: Number(form.budgetTo) || Number(form.budgetFrom) || 0,
        hostName: user?.name ?? currentUserMock.name,
        hostAvatar: user?.avatar ?? currentUserMock.avatar,
      })
      // No setSubmitting(false) on success — GigBoard.jsx closes this modal
      // right after, so there's nothing left to reset.
    } catch {
      setError('Could not post your gig. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="post-gig-modal-overlay">
      <div className="post-gig-modal-box">
        <div className="post-gig-modal-header">
          <h3 className="post-gig-modal-title">Post a gig opening</h3>
          <button onClick={onClose} className="post-gig-modal-close-btn"><X size={20} /></button>
        </div>

        {!user && (
          <p className="post-gig-modal-login-notice">
            You'll need to log in to keep this posting live — this demo still previews it in the feed.
          </p>
        )}
        {error && <p className="post-gig-modal-error">{error}</p>}

        <form onSubmit={handleSubmit} className="post-gig-modal-form">
          <div>
            <label className="post-gig-modal-label">Posting title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Need a DJ for a rooftop birthday tonight"
              className="post-gig-modal-input"
            />
          </div>
          <div className="post-gig-modal-grid-row">
            <div>
              <label className="post-gig-modal-label">Event type</label>
              <input
                required
                value={form.eventType}
                onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                placeholder="Wedding, birthday..."
                className="post-gig-modal-input"
              />
            </div>
            <div>
              <label className="post-gig-modal-label">Looking for</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="post-gig-modal-input-plain"
              >
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="post-gig-modal-grid-row">
            <div>
              <label className="post-gig-modal-label">Date</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="post-gig-modal-input-plain"
              />
            </div>
            <div>
              <label className="post-gig-modal-label">Time</label>
              <input
                type="time"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="post-gig-modal-input-plain"
              />
            </div>
          </div>
          <div>
            <label className="post-gig-modal-label">Location</label>
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Venue city / area"
              className="post-gig-modal-input"
            />
          </div>
          <div className="post-gig-modal-grid-row">
            <div>
              <label className="post-gig-modal-label">Budget from (₱)</label>
              <input
                type="number"
                min="0"
                required
                value={form.budgetFrom}
                onChange={(e) => setForm({ ...form, budgetFrom: e.target.value })}
                className="post-gig-modal-input-plain"
              />
            </div>
            <div>
              <label className="post-gig-modal-label">Budget to (₱)</label>
              <input
                type="number"
                min="0"
                value={form.budgetTo}
                onChange={(e) => setForm({ ...form, budgetTo: e.target.value })}
                className="post-gig-modal-input-plain"
              />
            </div>
          </div>
          <div>
            <label className="post-gig-modal-label">Details</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Set length, equipment provided, vibe/genre, anything performers should know..."
              className="post-gig-modal-input"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="post-gig-modal-submit-btn"
          >
            {submitting ? 'Posting…' : 'Post to Gig Board'}
          </button>
        </form>
      </div>
    </div>
  )
}
