import { useState } from 'react'
import { X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { createBooking } from '../api/queries'
import { USE_SUPABASE } from '../api/supabaseClient'
import '../css/BookingModal.css'

export default function BookingModal({ performer, onClose }) {
  const { user } = useAuth()
  const [form, setForm] = useState({ eventType: '', date: '', time: '', venue: '', notes: '' })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      if (USE_SUPABASE && user) {
        await createBooking(form, performer, user)
      } else {
        await new Promise((r) => setTimeout(r, 500)) // simulate request — see the login notice below
      }
      setSubmitted(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="booking-modal-overlay">
      <div className="booking-modal-box">
        <div className="booking-modal-header">
          <h3 className="booking-modal-title">
            {submitted ? 'Request sent!' : `Book ${performer.name}`}
          </h3>
          <button onClick={onClose} className="booking-modal-close-btn"><X size={20} /></button>
        </div>

        {submitted ? (
          <div className="booking-modal-success">
            <p className="booking-modal-success-text">
              Your booking request has been sent to {performer.name}. You'll be notified once they confirm
              availability, and you can track this booking from your dashboard.
            </p>
            <button
              onClick={onClose}
              className="booking-modal-done-btn"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="booking-modal-form">
            {!user && (
              <p className="booking-modal-login-notice">
                You'll need to log in to complete a real booking — this demo request still works without it.
              </p>
            )}
            <div>
              <label className="booking-modal-label">Event type</label>
              <input
                required
                value={form.eventType}
                onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                placeholder="Wedding, birthday, corporate event..."
                className="booking-modal-input"
              />
            </div>
            <div className="booking-modal-grid-row">
              <div>
                <label className="booking-modal-label">Date</label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="booking-modal-input-plain"
                />
              </div>
              <div>
                <label className="booking-modal-label">Time</label>
                <input
                  type="time"
                  required
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  className="booking-modal-input-plain"
                />
              </div>
            </div>
            <div>
              <label className="booking-modal-label">Venue / location</label>
              <input
                required
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="booking-modal-input"
                placeholder="Venue name & address"
              />
            </div>
            <div>
              <label className="booking-modal-label">Notes (optional)</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={3}
                className="booking-modal-input"
                placeholder="Song requests, set duration, equipment needs..."
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="booking-modal-submit-btn"
            >
              {submitting ? 'Sending request…' : 'Send booking request'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
