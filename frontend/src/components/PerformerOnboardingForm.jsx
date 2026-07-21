import { useState } from 'react'
import { categories } from '../api/queries'
import '../css/PerformerOnboardingForm.css'

// Shown on the Dashboard's performer view the first time a performer-role
// user hasn't created their own performers row yet (see
// getMyPerformerProfile in src/api/queries.js). Only rendered when
// USE_SUPABASE is true — in mock mode the Dashboard still shows the Nova Ray
// demo stand-in, same as before this integration.
export default function PerformerOnboardingForm({ user, onCreate }) {
  const [form, setForm] = useState({
    name: user?.name ?? '',
    category: categories[0],
    location: '',
    priceFrom: '',
    bio: '',
    tags: '',
    avatar: '',
    cover: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await onCreate({
        ...form,
        priceFrom: Number(form.priceFrom) || 0,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      })
    } catch {
      setError('Could not create your listing. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="performer-onboarding-card">
      <h2 className="performer-onboarding-title">Set up your performer listing</h2>
      <p className="performer-onboarding-subtitle">
        This is what clients will see on Search, the Gig Board, and the Leaderboard — you only need to do this
        once.
      </p>

      {error && <p className="performer-onboarding-error">{error}</p>}

      <form onSubmit={handleSubmit} className="performer-onboarding-form">
        <div>
          <label className="performer-onboarding-label">Stage / act name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Nova Ray"
            className="performer-onboarding-input"
          />
        </div>
        <div className="performer-onboarding-grid-row">
          <div>
            <label className="performer-onboarding-label">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="performer-onboarding-input-plain"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="performer-onboarding-label">Starting price (₱)</label>
            <input
              type="number"
              min="0"
              required
              value={form.priceFrom}
              onChange={(e) => setForm({ ...form, priceFrom: e.target.value })}
              className="performer-onboarding-input-plain"
            />
          </div>
        </div>
        <div>
          <label className="performer-onboarding-label">Location</label>
          <input
            required
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="e.g. Manila, PH"
            className="performer-onboarding-input"
          />
        </div>
        <div>
          <label className="performer-onboarding-label">Bio</label>
          <textarea
            required
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="A couple sentences clients will see on your profile..."
            className="performer-onboarding-input"
          />
        </div>
        <div>
          <label className="performer-onboarding-label">Tags (comma separated)</label>
          <input
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="Weddings, Corporate, Acoustic..."
            className="performer-onboarding-input"
          />
        </div>
        <div className="performer-onboarding-grid-row">
          <div>
            <label className="performer-onboarding-label">Avatar image URL</label>
            <input
              value={form.avatar}
              onChange={(e) => setForm({ ...form, avatar: e.target.value })}
              placeholder="https://..."
              className="performer-onboarding-input"
            />
          </div>
          <div>
            <label className="performer-onboarding-label">Cover image URL</label>
            <input
              value={form.cover}
              onChange={(e) => setForm({ ...form, cover: e.target.value })}
              placeholder="https://..."
              className="performer-onboarding-input"
            />
          </div>
        </div>
        <p className="performer-onboarding-image-note">
          No photo uploads yet — paste a link to an image hosted elsewhere for now.
        </p>
        <button type="submit" disabled={submitting} className="performer-onboarding-submit-btn">
          {submitting ? 'Creating your listing…' : 'Create my listing'}
        </button>
      </form>
    </div>
  )
}
