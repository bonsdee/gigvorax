import { useState } from 'react'
import { CalendarDays, MapPin, Wallet, Users, Flame, Pencil, Trash2 } from 'lucide-react'
import { daysUntil, formatEventDate } from '../utils/date'
import '../css/GigCard.css'

export default function GigCard({ gig, applied, onApply, onEdit, onDelete }) {
  const urgent = daysUntil(gig.date) <= 1
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const handleConfirmDelete = async () => {
    setDeleting(true)
    setDeleteError('')
    try {
      await onDelete(gig.id)
      // No setDeleting(false) on success — GigBoard.jsx removes this card
      // from the list right after, so there's nothing left to reset.
    } catch {
      setDeleteError('Could not delete this posting. Please try again.')
      setDeleting(false)
      setConfirmingDelete(false)
    }
  }

  return (
    <div className="gig-card">
      <div className="gig-card-header">
        <div className="gig-card-host">
          <img src={gig.hostAvatar} alt={gig.hostName} className="gig-card-avatar" />
          <div>
            <p className="gig-card-host-name">{gig.hostName}</p>
            <p className="gig-card-host-type">{gig.eventType}</p>
          </div>
        </div>
        <div className="gig-card-badges">
          {urgent && (
            <span className="gig-card-urgent-badge">
              <Flame size={12} /> {formatEventDate(gig.date)}
            </span>
          )}
          <span className="gig-card-category-badge">{gig.category}</span>
        </div>
      </div>

      <h3 className="gig-card-title">{gig.title}</h3>
      <p className="gig-card-description">{gig.description}</p>

      <div className="gig-card-meta">
        <span className="gig-card-meta-item"><CalendarDays size={13} /> {formatEventDate(gig.date)} · {gig.time}</span>
        <span className="gig-card-meta-item"><MapPin size={13} /> {gig.location}</span>
        <span className="gig-card-meta-item"><Wallet size={13} /> ₱{gig.budgetFrom.toLocaleString()}–{gig.budgetTo.toLocaleString()}</span>
        <span className="gig-card-meta-item"><Users size={13} /> {gig.applicantCount ?? 0} applied</span>
      </div>

      <div className="gig-card-footer">
        {gig.mine ? (
          <span className="gig-card-mine-label">
            Your posting{daysUntil(gig.date) < 0 && ' · Past'}
          </span>
        ) : (
          <span className="gig-card-posted-label">Posted {new Date(gig.postedAt).toLocaleDateString()}</span>
        )}

        {gig.mine ? (
          confirmingDelete ? (
            <div className="gig-card-delete-confirm">
              <span className="gig-card-delete-confirm-text">Delete this posting?</span>
              <button onClick={handleConfirmDelete} disabled={deleting} className="gig-card-delete-confirm-btn">
                {deleting ? 'Deleting…' : 'Yes, delete'}
              </button>
              <button onClick={() => setConfirmingDelete(false)} disabled={deleting} className="gig-card-cancel-btn">
                Cancel
              </button>
            </div>
          ) : (
            <div className="gig-card-owner-actions">
              <button onClick={() => onEdit(gig)} className="gig-card-edit-btn">
                <Pencil size={13} /> Edit
              </button>
              <button onClick={() => setConfirmingDelete(true)} className="gig-card-delete-btn">
                <Trash2 size={13} /> Delete
              </button>
            </div>
          )
        ) : applied ? (
          <span className="gig-card-applied-badge">Applied ✓</span>
        ) : (
          <button
            onClick={() => onApply(gig)}
            className="gig-card-apply-btn"
          >
            Apply
          </button>
        )}
      </div>
      {deleteError && <p className="gig-card-delete-error">{deleteError}</p>}
    </div>
  )
}
