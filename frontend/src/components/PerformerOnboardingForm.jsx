import { useState } from 'react'
import { categories } from '../api/queries'
import PerformerProfileFields from './PerformerProfileFields'
import '../css/PerformerOnboardingForm.css'

// Shown on the Dashboard's performer view the first time a performer-role
// user hasn't created their own performers row yet (see
// getMyPerformerProfile in src/api/queries.js). Only rendered when
// USE_SUPABASE is true — in mock mode the Dashboard still shows the Nova Ray
// demo stand-in, same as before this integration. Once a listing exists,
// EditPerformerProfileModal.jsx reuses the same fields to edit it afterward.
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
        This is what clients will see on Search, the Gig Board, and the Leaderboard — you can edit it anytime
        afterward from your Dashboard.
      </p>

      {error && <p className="performer-onboarding-error">{error}</p>}

      <form onSubmit={handleSubmit} className="performer-onboarding-form">
        <PerformerProfileFields form={form} setForm={setForm} ownerId={user?.id} />
        <button type="submit" disabled={submitting} className="performer-onboarding-submit-btn">
          {submitting ? 'Creating your listing…' : 'Create my listing'}
        </button>
      </form>
    </div>
  )
}
