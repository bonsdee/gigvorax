import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Music4, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/AuthLayout'
import SocialButtons from '../components/SocialButtons'
import '../css/Signup.css'

export default function Signup() {
  const { signup, loading } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('client')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [confirmationSent, setConfirmationSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { needsEmailConfirmation } = await signup({ ...form, role })
      if (needsEmailConfirmation) {
        // Supabase project has "Confirm email" on — the account exists but
        // there's no session yet, so there's no dashboard to send them to.
        setConfirmationSent(true)
        return
      }
      navigate('/dashboard')
    } catch {
      setError('Could not create your account. Please try again.')
    }
  }

  if (confirmationSent) {
    return (
      <AuthLayout title="Check your email" subtitle="One more step to activate your account.">
        <p className="signup-confirmation-text">
          We sent a confirmation link to <strong>{form.email}</strong>. Click it to activate your
          account, then come back and log in.
        </p>
        <Link to="/login" className="signup-confirmation-login-link">
          Back to login
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Create your account" subtitle="Join Gigvorax as a client or a performer.">
      <div className="signup-role-grid">
        <button
          type="button"
          onClick={() => setRole('client')}
          className={`signup-role-btn ${
            role === 'client' ? 'signup-role-btn-active' : 'signup-role-btn-inactive'
          }`}
        >
          <Users size={20} />
          I'm booking talent
        </button>
        <button
          type="button"
          onClick={() => setRole('performer')}
          className={`signup-role-btn ${
            role === 'performer' ? 'signup-role-btn-active' : 'signup-role-btn-inactive'
          }`}
        >
          <Music4 size={20} />
          I'm a performer
        </button>
      </div>

      <SocialButtons />
      <div className="signup-divider-row">
        <div className="signup-divider-line" /> or continue with email <div className="signup-divider-line" />
      </div>

      <form onSubmit={handleSubmit} className="signup-form">
        <div>
          <label className="signup-label">Full name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="signup-input"
            placeholder="Jane Dela Cruz"
          />
        </div>
        <div>
          <label className="signup-label">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="signup-input"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="signup-label">Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="signup-input"
            placeholder="At least 8 characters"
          />
        </div>
        {error && <p className="signup-error">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="signup-submit-btn"
        >
          {loading ? 'Creating account…' : `Sign up as ${role === 'client' ? 'a client' : 'a performer'}`}
        </button>
      </form>
      <p className="signup-login-text">
        Already have an account? <Link to="/login" className="signup-login-link">Log in</Link>
      </p>
    </AuthLayout>
  )
}
