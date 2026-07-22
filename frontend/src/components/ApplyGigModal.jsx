import { useState } from 'react'
import { X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import '../css/ApplyGigModal.css'

export default function ApplyGigModal({ gig, onClose, onSubmit }) {
  const { user } = useAuth()
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      // Wait for the actual write (GigBoard.jsx#handleApply, which owns the
      // real-vs-demo branching) before claiming success — previously this
      // showed "sent" immediately and fired onSubmit without awaiting it, so
      // a failed or silently-skipped application still looked like it worked.
      await onSubmit(gig.id, note)
      setSubmitted(true)
    } catch {
      setError('Could not send your application. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="apply-gig-modal-overlay">
      <div className="apply-gig-modal-box">
        <div className="apply-gig-modal-header">
          <h3 className="apply-gig-modal-title">
            {submitted ? 'Application sent!' : `Apply to ${gig.hostName}'s gig`}
          </h3>
          <button onClick={onClose} className="apply-gig-modal-close-btn"><X size={20} /></button>
        </div>

        {submitted ? (
          <div className="apply-gig-modal-success">
            <p className="apply-gig-modal-success-text">
              {gig.hostName} will see your application for "{gig.title}" and can reach out via Messages to confirm details.
            </p>
            <button
              onClick={onClose}
              className="apply-gig-modal-done-btn"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="apply-gig-modal-form">
            {!user && (
              <p className="apply-gig-modal-login-notice">
                You'll need to log in to submit a real application — this demo request still works without it.
              </p>
            )}
            {error && <p className="apply-gig-modal-error">{error}</p>}
            <p className="apply-gig-modal-gig-info">{gig.title} · {gig.location} · {gig.time}</p>
            <div>
              <label className="apply-gig-modal-label">Message to host (optional)</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={4}
                placeholder="Introduce yourself, share your rate, and confirm your availability..."
                className="apply-gig-modal-textarea"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="apply-gig-modal-submit-btn"
            >
              {submitting ? 'Sending…' : 'Send application'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
