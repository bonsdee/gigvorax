import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import ImageUploadField from '../components/ImageUploadField'
import '../css/Profile.css'

export default function Profile() {
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState({ name: user?.name ?? '', avatar: user?.avatar ?? '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaved(false)
    setSubmitting(true)
    try {
      await updateProfile({ name: form.name.trim(), avatar: form.avatar })
      setSaved(true)
    } catch {
      setError('Could not save your changes. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1 className="profile-title">Your profile</h1>
        <p className="profile-subtitle">Update how your name and photo appear across Gigvorax.</p>
      </div>

      <form onSubmit={handleSubmit} className="profile-card">
        <ImageUploadField
          label="Profile photo"
          value={form.avatar}
          onChange={(url) => setForm({ ...form, avatar: url })}
          folder="avatars"
          ownerId={user?.id}
          shape="circle"
          fallbackLetter={(form.name || user?.name || '?').charAt(0).toUpperCase()}
        />

        <div>
          <label className="profile-label">Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="profile-input"
          />
        </div>

        <div className="profile-readonly-grid">
          <div>
            <label className="profile-label">Email</label>
            <p className="profile-readonly-value">{user?.email ?? '—'}</p>
          </div>
          <div>
            <label className="profile-label">Account type</label>
            <p className="profile-readonly-value">{user?.role === 'performer' ? 'Performer' : 'Client'}</p>
          </div>
        </div>

        {error && <p className="profile-error">{error}</p>}
        {saved && !error && <p className="profile-saved">Saved.</p>}

        <button type="submit" disabled={submitting} className="profile-save-btn">
          {submitting ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  )
}
