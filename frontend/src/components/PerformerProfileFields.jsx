import { categories } from '../api/queries'
import ImageUploadField from './ImageUploadField'
import '../css/PerformerOnboardingForm.css'

// The actual form fields shared by PerformerOnboardingForm (first-time setup)
// and EditPerformerProfileModal (editing afterward) — identical field set
// either way, so this is the one place that defines them. Reuses
// PerformerOnboardingForm's CSS classes since the look is meant to match
// exactly; only the surrounding chrome (card vs. modal) differs between
// the two callers. `ownerId` (the signed-in user's auth id) is threaded
// through to ImageUploadField so uploads land in that user's own Storage
// folder — see src/api/storage.js.
export default function PerformerProfileFields({ form, setForm, ownerId }) {
  return (
    <>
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
        <ImageUploadField
          label="Avatar image"
          value={form.avatar}
          onChange={(url) => setForm({ ...form, avatar: url })}
          folder="performer-avatars"
          ownerId={ownerId}
        />
        <ImageUploadField
          label="Cover image"
          value={form.cover}
          onChange={(url) => setForm({ ...form, cover: url })}
          folder="performer-covers"
          ownerId={ownerId}
        />
      </div>
    </>
  )
}
