import { useState } from 'react'
import { X } from 'lucide-react'
import PerformerProfileFields from './PerformerProfileFields'
import '../css/EditPerformerProfileModal.css'

// Lets a performer edit the listing they already created via
// PerformerOnboardingForm — reuses the exact same fields, just pre-filled
// with the current values and wired to onSave (Dashboard.jsx#handleUpdateProfile)
// instead of onCreate.
export default function EditPerformerProfileModal({ performer, onClose, onSave, ownerId }) {
  const [form, setForm] = useState({
    name: performer.name ?? '',
    category: performer.category,
    location: performer.location ?? '',
    priceFrom: performer.priceFrom ?? '',
    bio: performer.bio ?? '',
    tags: (performer.tags ?? []).join(', '),
    avatar: performer.avatar ?? '',
    cover: performer.cover ?? '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await onSave({
        ...form,
        priceFrom: Number(form.priceFrom) || 0,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      })
      onClose()
    } catch {
      setError('Could not save your changes. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="edit-performer-modal-overlay">
      <div className="edit-performer-modal-box">
        <div className="edit-performer-modal-header">
          <h3 className="edit-performer-modal-title">Edit your listing</h3>
          <button onClick={onClose} className="edit-performer-modal-close-btn"><X size={20} /></button>
        </div>

        {error && <p className="edit-performer-modal-error">{error}</p>}

        <form onSubmit={handleSubmit} className="edit-performer-modal-form">
          <PerformerProfileFields form={form} setForm={setForm} ownerId={ownerId} />
          <button type="submit" disabled={submitting} className="edit-performer-modal-submit-btn">
            {submitting ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>
    </div>
  )
}
